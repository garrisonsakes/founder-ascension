import { supabaseAdmin } from '@/lib/supabase'
import { isSuppressed, addSuppression } from './suppression'
import { renderTemplate } from './template-renderer'
import { addLeadsToCampaign } from './instantly-client'
import { logPipelineStep } from '@/lib/automation-logger'
import { sendSlackAlert } from '@/lib/slack'
import { DEFAULT_SEND_WINDOW } from './constants'
import type { OutboundCampaign, OutboundLead, SequenceStep } from './types'

/** Enroll a lead in a campaign sequence. */
export async function enrollLead(leadId: string, campaignId: string): Promise<string | null> {
  // Check suppression
  const { data: lead } = await supabaseAdmin
    .from('outbound_leads')
    .select('email')
    .eq('id', leadId)
    .single()

  if (!lead || await isSuppressed(lead.email)) return null

  // Check not already enrolled
  const { data: existing } = await supabaseAdmin
    .from('outbound_sequences')
    .select('id')
    .eq('lead_id', leadId)
    .eq('campaign_id', campaignId)
    .maybeSingle()

  if (existing) return existing.id

  // Get campaign first step timing
  const { data: campaign } = await supabaseAdmin
    .from('outbound_campaigns')
    .select('sequence_steps')
    .eq('id', campaignId)
    .single()

  const steps = (campaign?.sequence_steps ?? []) as SequenceStep[]
  const firstStep = steps[0]
  const nextSendAt = calculateNextSendTime(firstStep?.delay_days ?? 0, firstStep?.send_window)

  const { data: seq } = await supabaseAdmin
    .from('outbound_sequences')
    .insert({
      lead_id: leadId,
      campaign_id: campaignId,
      current_step: 0,
      status: 'active',
      next_send_at: nextSendAt,
    })
    .select('id')
    .single()

  // Increment campaign enrolled count
  // RPC placeholder removed — using manual increment below
  await supabaseAdmin
    .from('outbound_campaigns')
    .update({ total_enrolled: (campaign as unknown as OutboundCampaign)?.total_enrolled + 1 || 1 })
    .eq('id', campaignId)

  return seq?.id ?? null
}

/** Process the next step for a sequence. Called by the cron job. */
export async function processNextStep(sequenceId: string): Promise<void> {
  const { data: seq } = await supabaseAdmin
    .from('outbound_sequences')
    .select('*, outbound_leads(*), outbound_campaigns(*)')
    .eq('id', sequenceId)
    .single()

  if (!seq || seq.status !== 'active') return

  const lead = seq.outbound_leads as unknown as OutboundLead
  const campaign = seq.outbound_campaigns as unknown as OutboundCampaign
  const steps = campaign.sequence_steps as SequenceStep[]
  const currentStep = steps[seq.current_step]

  if (!currentStep) {
    // Sequence complete
    await supabaseAdmin.from('outbound_sequences')
      .update({ status: 'completed', completed_at: new Date().toISOString() })
      .eq('id', sequenceId)
    return
  }

  // Check suppression before sending
  if (await isSuppressed(lead.email)) {
    await supabaseAdmin.from('outbound_sequences')
      .update({ status: 'removed', exit_reason: 'suppressed' })
      .eq('id', sequenceId)
    return
  }

  // Load template
  const { data: template } = await supabaseAdmin
    .from('outbound_templates')
    .select('subject, body')
    .eq('id', currentStep.template_id)
    .single()

  if (!template) return

  // Render with lead data
  const subject = renderTemplate(template.subject, lead)
  const body = renderTemplate(template.body, lead)

  // Create email record
  const { data: emailRecord } = await supabaseAdmin
    .from('outbound_emails')
    .insert({
      sequence_id: sequenceId,
      campaign_id: campaign.id,
      lead_id: lead.id,
      template_id: currentStep.template_id,
      step_number: currentStep.step_number,
      subject,
      body,
      status: 'pending',
    })
    .select('id')
    .single()

  // Send via Instantly
  if (campaign.instantly_campaign_id) {
    try {
      await addLeadsToCampaign(campaign.instantly_campaign_id, [{
        email: lead.email,
        first_name: lead.first_name ?? undefined,
        last_name: lead.last_name ?? undefined,
        company_name: lead.company ?? undefined,
      }])

      await supabaseAdmin.from('outbound_emails')
        .update({ status: 'sent', sent_at: new Date().toISOString() })
        .eq('id', emailRecord?.id)

    } catch (err) {
      await supabaseAdmin.from('outbound_emails')
        .update({ status: 'failed', error: String(err) })
        .eq('id', emailRecord?.id)
    }
  }

  // Advance sequence
  const nextStepIdx = seq.current_step + 1
  const nextStep = steps[nextStepIdx]

  if (nextStep) {
    const nextSendAt = calculateNextSendTime(nextStep.delay_days, nextStep.send_window)
    await supabaseAdmin.from('outbound_sequences')
      .update({ current_step: nextStepIdx, next_send_at: nextSendAt })
      .eq('id', sequenceId)
  } else {
    await supabaseAdmin.from('outbound_sequences')
      .update({ status: 'completed', completed_at: new Date().toISOString() })
      .eq('id', sequenceId)
  }

  await logPipelineStep(emailRecord?.id ?? sequenceId, 'handler_completed', 'sequence-engine')
}

/** Handle a reply event — exit the sequence. */
export async function handleReply(leadEmail: string): Promise<void> {
  // Find active sequences for this lead
  const { data: lead } = await supabaseAdmin
    .from('outbound_leads')
    .select('id')
    .eq('email', leadEmail)
    .maybeSingle()

  if (!lead) return

  await supabaseAdmin.from('outbound_sequences')
    .update({ status: 'replied', exit_reason: 'replied', completed_at: new Date().toISOString() })
    .eq('lead_id', lead.id)
    .eq('status', 'active')

  await supabaseAdmin.from('outbound_leads')
    .update({ status: 'replied' })
    .eq('id', lead.id)

  await sendSlackAlert('positive_reply', `New reply from ${leadEmail}`, { lead_id: lead.id })
}

/** Handle a bounce — suppress and exit. */
export async function handleBounce(leadEmail: string): Promise<void> {
  await addSuppression(leadEmail, 'bounce', 'instantly')

  const { data: lead } = await supabaseAdmin
    .from('outbound_leads')
    .select('id')
    .eq('email', leadEmail)
    .maybeSingle()

  if (!lead) return

  await supabaseAdmin.from('outbound_sequences')
    .update({ status: 'bounced', exit_reason: 'bounced' })
    .eq('lead_id', lead.id)
    .eq('status', 'active')
}

/** Handle an unsubscribe — global suppression, exit all sequences. */
export async function handleUnsubscribe(leadEmail: string): Promise<void> {
  await addSuppression(leadEmail, 'unsubscribe', 'instantly')

  const { data: lead } = await supabaseAdmin
    .from('outbound_leads')
    .select('id')
    .eq('email', leadEmail)
    .maybeSingle()

  if (!lead) return

  await supabaseAdmin.from('outbound_sequences')
    .update({ status: 'unsubscribed', exit_reason: 'unsubscribed' })
    .eq('lead_id', lead.id)
    .eq('status', 'active')
}

/** Handle a booking — attribute and exit. */
export async function handleBooking(leadId: string, metadata?: Record<string, unknown>): Promise<void> {
  // Find the most recent active sequence for attribution
  const { data: seq } = await supabaseAdmin
    .from('outbound_sequences')
    .select('id, campaign_id')
    .eq('lead_id', leadId)
    .order('enrolled_at', { ascending: false })
    .limit(1)
    .maybeSingle()

  // Find the last sent email for attribution
  const { data: lastEmail } = await supabaseAdmin
    .from('outbound_emails')
    .select('id, template_id, ab_variant, step_number')
    .eq('lead_id', leadId)
    .eq('status', 'sent')
    .order('sent_at', { ascending: false })
    .limit(1)
    .maybeSingle()

  // Create attribution record
  await supabaseAdmin.from('outbound_booking_attribution').insert({
    lead_id: leadId,
    campaign_id: seq?.campaign_id,
    sequence_id: seq?.id,
    email_id: lastEmail?.id,
    template_id: lastEmail?.template_id,
    ab_variant: lastEmail?.ab_variant,
    step_number: lastEmail?.step_number,
    metadata: metadata ?? {},
  })

  // Exit sequence
  if (seq) {
    await supabaseAdmin.from('outbound_sequences')
      .update({ status: 'booked', exit_reason: 'booked', completed_at: new Date().toISOString() })
      .eq('id', seq.id)
  }

  await supabaseAdmin.from('outbound_leads')
    .update({ status: 'booked' })
    .eq('id', leadId)

  await sendSlackAlert('call_booked', `Call booked for lead ${leadId}`, {
    campaign: seq?.campaign_id ?? 'unknown',
    step: lastEmail?.step_number ?? 0,
  })
}

/** Calculate next send time respecting business hours and timezone. */
export function calculateNextSendTime(
  delayDays: number,
  sendWindow?: { start_hour: number; end_hour: number },
  timezone?: string,
): string {
  const window = sendWindow ?? DEFAULT_SEND_WINDOW
  const now = new Date()
  const sendDate = new Date(now.getTime() + delayDays * 86400_000)

  // Deterministic minute jitter (avoid all sends at :00)
  const jitterMin = ((delayDays * 17 + 7) % 50) + 5 // 5-54 range, deterministic

  // Adjust to business hours (using UTC offset if timezone provided)
  const hour = sendDate.getUTCHours() + (timezone ? getTimezoneOffset(timezone) : 0)
  if (hour < window.start_hour) {
    sendDate.setUTCHours(window.start_hour - (timezone ? getTimezoneOffset(timezone) : 0), jitterMin, 0)
  } else if (hour >= window.end_hour) {
    sendDate.setDate(sendDate.getDate() + 1)
    sendDate.setHours(window.start_hour, Math.floor(Math.random() * 59), 0)
  }

  // Skip weekends
  const day = sendDate.getDay()
  if (day === 0) sendDate.setDate(sendDate.getDate() + 1) // Sunday → Monday
  if (day === 6) sendDate.setDate(sendDate.getDate() + 2) // Saturday → Monday

  return sendDate.toISOString()
}

/** Get UTC offset in hours for a timezone string. */
function getTimezoneOffset(tz: string): number {
  try {
    const now = new Date()
    const utcStr = now.toLocaleString('en-US', { timeZone: 'UTC' })
    const tzStr = now.toLocaleString('en-US', { timeZone: tz })
    return (new Date(tzStr).getTime() - new Date(utcStr).getTime()) / 3600_000
  } catch {
    return 0 // fallback to UTC
  }
}
