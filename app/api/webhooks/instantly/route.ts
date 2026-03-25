import { NextRequest, NextResponse } from 'next/server'
import crypto from 'crypto'
import { supabaseAdmin } from '@/lib/supabase'
import { WebhookRouter } from '@/lib/webhook-router'
import { handleReply, handleBounce, handleUnsubscribe } from '@/lib/outbound/sequence-engine'

/**
 * POST /api/webhooks/instantly
 * Instantly.ai webhook receiver — signature verify, update outbound_emails, route to sequence-engine.
 */
export async function POST(req: NextRequest) {
  const body = await req.text()

  // 1. Signature verification
  const secret = process.env.INSTANTLY_WEBHOOK_SECRET
  if (secret) {
    const sig = req.headers.get('x-instantly-signature') ?? req.headers.get('instantly-signature')
    if (!sig) {
      return NextResponse.json({ error: 'Missing signature' }, { status: 401 })
    }
    const expected = crypto.createHmac('sha256', secret).update(body).digest('hex')
    if (sig !== expected) {
      return NextResponse.json({ error: 'Invalid signature' }, { status: 401 })
    }
  }

  let parsed: Record<string, unknown>
  try {
    parsed = JSON.parse(body)
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 })
  }

  const eventType = (parsed.event_type ?? parsed.event ?? 'unknown') as string
  const leadEmail = (parsed.lead_email ?? parsed.email ?? (parsed.lead as Record<string, unknown>)?.email) as string | undefined

  if (!leadEmail) {
    return NextResponse.json({ error: 'Missing lead email' }, { status: 422 })
  }

  // 2. Update outbound_emails timestamps based on event type
  const now = new Date().toISOString()
  const emailLookup = await supabaseAdmin
    .from('outbound_emails')
    .select('id')
    .eq('status', 'sent')
    .order('sent_at', { ascending: false })

  // Find the email record for this lead
  const { data: emailRecords } = await supabaseAdmin
    .from('outbound_emails')
    .select('id, lead_id')
    .eq('status', 'sent')
    .order('sent_at', { ascending: false })

  // Match by lead email through the leads table
  const { data: lead } = await supabaseAdmin
    .from('outbound_leads')
    .select('id')
    .eq('email', leadEmail)
    .maybeSingle()

  const leadId = lead?.id
  let matchedEmailId: string | undefined

  if (leadId && emailRecords) {
    const match = emailRecords.find(e => e.lead_id === leadId)
    matchedEmailId = match?.id
  }

  const timestampUpdates: Record<string, Record<string, string>> = {
    'email.sent': { status: 'sent', sent_at: now },
    'email.opened': { status: 'opened', opened_at: now },
    'email.clicked': { status: 'clicked', clicked_at: now },
    'email.replied': { status: 'replied', replied_at: now },
    'email.bounced': { status: 'bounced', bounced_at: now },
    'email.unsubscribed': { status: 'unsubscribed' },
  }

  if (matchedEmailId && timestampUpdates[eventType]) {
    await supabaseAdmin
      .from('outbound_emails')
      .update(timestampUpdates[eventType])
      .eq('id', matchedEmailId)
  }

  // 3. Route to sequence-engine handlers
  const router = new WebhookRouter()
    .on('email.replied', async () => {
      await handleReply(leadEmail)
    })
    .on('email.bounced', async () => {
      await handleBounce(leadEmail)
    })
    .on('email.unsubscribed', async () => {
      await handleUnsubscribe(leadEmail)
    })

  try {
    const result = await router.route(eventType, parsed)

    if (result.errors.length > 0) {
      console.error('[instantly-webhook] Handler errors:', result.errors)
      return NextResponse.json(
        { status: 'partial', eventType, matched: result.matched, errors: result.errors.length },
        { status: 207 },
      )
    }

    return NextResponse.json({ status: 'processed', eventType, matched: result.matched })
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err)
    console.error('[instantly-webhook] Fatal error:', msg)
    return NextResponse.json({ error: 'Processing failed' }, { status: 500 })
  }
}
