import { supabaseAdmin } from '@/lib/supabase'
import { renderTemplate } from './template-renderer'
import {
  PRE_CALL_SEQUENCE,
  POST_CALL_SEQUENCE,
  PRE_CALL_TEMPLATES,
  POST_CALL_TEMPLATES,
  type IndoctrinationStep,
} from './indoctrination'
import type { OutboundLead } from './types'

const RESEND_API_URL = 'https://api.resend.com/emails'

/** Start a pre-call indoctrination sequence when a call is booked. */
export async function startPreCallSequence(
  leadId: string,
  callScheduledAt: string,
): Promise<string | null> {
  const { data: existing } = await supabaseAdmin
    .from('indoctrination_sequences')
    .select('id')
    .eq('lead_id', leadId)
    .eq('sequence_type', 'pre_call')
    .maybeSingle()

  if (existing) return existing.id

  const firstStep = PRE_CALL_SEQUENCE[0]
  const nextSendAt = new Date(Date.now() + (firstStep.delay_hours * 3600_000)).toISOString()

  const { data: seq } = await supabaseAdmin
    .from('indoctrination_sequences')
    .insert({
      lead_id: leadId,
      sequence_type: 'pre_call',
      call_scheduled_at: callScheduledAt,
      next_send_at: nextSendAt,
    })
    .select('id')
    .single()

  return seq?.id ?? null
}

/** Start a post-call indoctrination sequence after a diagnostic call. */
export async function startPostCallSequence(leadId: string): Promise<string | null> {
  const { data: existing } = await supabaseAdmin
    .from('indoctrination_sequences')
    .select('id')
    .eq('lead_id', leadId)
    .eq('sequence_type', 'post_call')
    .maybeSingle()

  if (existing) return existing.id

  // Cancel any active pre-call sequence
  await supabaseAdmin
    .from('indoctrination_sequences')
    .update({ status: 'completed' })
    .eq('lead_id', leadId)
    .eq('sequence_type', 'pre_call')
    .eq('status', 'active')

  const firstStep = POST_CALL_SEQUENCE[0]
  const nextSendAt = new Date(Date.now() + (firstStep.delay_hours * 3600_000)).toISOString()

  const { data: seq } = await supabaseAdmin
    .from('indoctrination_sequences')
    .insert({
      lead_id: leadId,
      sequence_type: 'post_call',
      call_completed_at: new Date().toISOString(),
      next_send_at: nextSendAt,
    })
    .select('id')
    .single()

  return seq?.id ?? null
}

/** Process the next step of an indoctrination sequence. Called by cron. */
export async function processIndoctrinationStep(sequenceId: string): Promise<void> {
  const { data: seq } = await supabaseAdmin
    .from('indoctrination_sequences')
    .select('*')
    .eq('id', sequenceId)
    .single()

  if (!seq || seq.status !== 'active') return

  const steps = seq.sequence_type === 'pre_call' ? PRE_CALL_SEQUENCE : POST_CALL_SEQUENCE
  const templates = seq.sequence_type === 'pre_call' ? PRE_CALL_TEMPLATES : POST_CALL_TEMPLATES
  const currentStep = steps[seq.current_step]
  if (!currentStep) {
    await supabaseAdmin.from('indoctrination_sequences')
      .update({ status: 'completed', completed_at: new Date().toISOString() })
      .eq('id', sequenceId)
    return
  }

  // Load lead
  const { data: lead } = await supabaseAdmin
    .from('outbound_leads')
    .select('*')
    .eq('id', seq.lead_id)
    .single()

  if (!lead) return

  const template = templates[currentStep.template_key]
  if (!template) return

  // Render
  const subject = renderTemplate(template.subject, lead as unknown as Partial<OutboundLead>, {
    '{{call_date}}': seq.call_scheduled_at ? new Date(seq.call_scheduled_at).toLocaleDateString() : 'TBD',
    '{{audit_findings}}': (seq.metadata as Record<string, string>)?.audit_findings ?? '[Your personalized findings]',
    '{{protocol_summary}}': (seq.metadata as Record<string, string>)?.protocol_summary ?? '[Your custom protocol]',
    '{{next_step_cta}}': (seq.metadata as Record<string, string>)?.next_step_cta ?? 'Reply to this email to get started.',
    '{{primary_biomarker}}': (seq.metadata as Record<string, string>)?.primary_biomarker ?? 'cortisol-to-testosterone ratio',
  })
  const body = renderTemplate(template.body, lead as unknown as Partial<OutboundLead>, {
    '{{call_date}}': seq.call_scheduled_at ? new Date(seq.call_scheduled_at).toLocaleDateString() : 'TBD',
    '{{audit_findings}}': (seq.metadata as Record<string, string>)?.audit_findings ?? '[Your personalized findings]',
    '{{protocol_summary}}': (seq.metadata as Record<string, string>)?.protocol_summary ?? '[Your custom protocol]',
    '{{next_step_cta}}': (seq.metadata as Record<string, string>)?.next_step_cta ?? 'Reply to this email to get started.',
    '{{primary_biomarker}}': (seq.metadata as Record<string, string>)?.primary_biomarker ?? 'cortisol-to-testosterone ratio',
  })

  // Send via Resend
  let resendMessageId: string | null = null
  try {
    const res = await fetch(RESEND_API_URL, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.RESEND_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: process.env.RESEND_FROM_EMAIL ?? 'garrison@founderascension.com',
        to: lead.email,
        subject,
        text: body,
      }),
    })

    if (res.ok) {
      const data = await res.json()
      resendMessageId = data.id
    }
  } catch {
    // Log but don't fail the sequence
  }

  // Record email
  await supabaseAdmin.from('indoctrination_emails').insert({
    sequence_id: sequenceId,
    lead_id: seq.lead_id,
    template_key: currentStep.template_key,
    subject,
    body,
    step_number: seq.current_step,
    sent_at: new Date().toISOString(),
    status: resendMessageId ? 'sent' : 'failed',
    resend_message_id: resendMessageId,
  })

  // Advance
  const nextStepIdx = seq.current_step + 1
  const nextStep = steps[nextStepIdx]

  if (nextStep) {
    let nextSendAt: string
    if (nextStep.delay_hours < 0 && seq.call_scheduled_at) {
      // Negative delay = hours BEFORE call
      nextSendAt = new Date(new Date(seq.call_scheduled_at).getTime() + (nextStep.delay_hours * 3600_000)).toISOString()
    } else {
      const baseTime = seq.sequence_type === 'post_call' ? seq.call_completed_at : seq.created_at
      nextSendAt = new Date(new Date(baseTime).getTime() + (nextStep.delay_hours * 3600_000)).toISOString()
    }

    await supabaseAdmin.from('indoctrination_sequences')
      .update({ current_step: nextStepIdx, next_send_at: nextSendAt })
      .eq('id', sequenceId)
  } else {
    await supabaseAdmin.from('indoctrination_sequences')
      .update({ status: 'completed', completed_at: new Date().toISOString() })
      .eq('id', sequenceId)
  }
}
