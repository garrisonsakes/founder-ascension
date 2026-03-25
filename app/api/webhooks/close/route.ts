import { NextRequest, NextResponse } from 'next/server'
import crypto from 'crypto'
import { supabaseAdmin } from '@/lib/supabase'
import { isDuplicate } from '@/lib/webhook-dedup'
import { validatePayload, WebhookEnvelopeSchema } from '@/lib/webhook-validate'
import { enrichEvent } from '@/lib/webhook-enrich'
import { checkRateLimit } from '@/lib/webhook-rate-limiter'
import { logPipelineStep } from '@/lib/automation-logger'
import { logWebhookFailure } from '@/lib/webhook-retry'
import { closeBreaker } from '@/lib/circuit-breaker'

/**
 * POST /api/webhooks/close
 * Close.com webhook receiver — signature verify → dedup → validate → enrich → route
 */
export async function POST(req: NextRequest) {
  const body = await req.text()
  const sig = req.headers.get('x-close-signature') ?? req.headers.get('close-sig')

  // 1. Signature verification
  const secret = process.env.CLOSE_WEBHOOK_SECRET
  if (secret && sig) {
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

  const eventId = (parsed.event_id ?? parsed.id ?? `close-${Date.now()}`) as string
  const eventType = (parsed.event_type ?? parsed.type ?? 'unknown') as string

  await logPipelineStep(eventId, 'received', 'close-webhook', { eventType })

  // 2. Rate limiting
  const rl = checkRateLimit('close.com')
  if (!rl.allowed) {
    return NextResponse.json(
      { error: 'Rate limited' },
      { status: 429, headers: { 'Retry-After': String(rl.retryAfter) } },
    )
  }

  // 3. Deduplication
  if (await isDuplicate(eventId, 'close')) {
    await logPipelineStep(eventId, 'deduplicated', 'dedup-filter')
    return NextResponse.json({ status: 'duplicate', eventId })
  }

  // 4. Validation
  const validation = validatePayload(WebhookEnvelopeSchema, {
    event_id: eventId,
    event_type: eventType,
    payload: parsed,
  })
  if (!validation.success) {
    await logPipelineStep(eventId, 'validated', 'data-validator', { errors: validation.errors })
    return NextResponse.json({ error: 'Validation failed', details: validation.errors }, { status: 422 })
  }

  // 5. Circuit breaker check
  if (!(await closeBreaker.canExecute())) {
    await logPipelineStep(eventId, 'error_routed', 'error-router', { reason: 'circuit_open' })
    await logWebhookFailure(eventType, eventId, parsed, 'Circuit breaker open for Close.com')
    return NextResponse.json({ error: 'Service temporarily unavailable' }, { status: 503 })
  }

  // 6. Enrichment
  const enrichment = await enrichEvent(parsed)
  await logPipelineStep(eventId, 'enriched', 'enrichment', { clientId: enrichment.clientId })

  // 7. Route by event type
  try {
    await routeCloseEvent(eventType, eventId, parsed, enrichment)
    await closeBreaker.recordSuccess()
    await logPipelineStep(eventId, 'routed', 'close-event-router', { eventType })
    return NextResponse.json({ status: 'processed', eventId })
  } catch (err) {
    await closeBreaker.recordFailure()
    const msg = err instanceof Error ? err.message : String(err)
    await logWebhookFailure(eventType, eventId, parsed, msg)
    await logPipelineStep(eventId, 'handler_failed', 'close-event-router', { error: msg })
    return NextResponse.json({ error: 'Processing failed' }, { status: 500 })
  }
}

async function routeCloseEvent(
  eventType: string,
  eventId: string,
  payload: Record<string, unknown>,
  enrichment: { clientId?: string; metadata: Record<string, unknown> },
) {
  const leadId = payload.lead_id as string | undefined

  if (eventType.startsWith('note.')) {
    await supabaseAdmin.from('activities').insert({
      type: 'note', event_id: eventId, lead_id: leadId,
      client_id: enrichment.clientId, payload, source: 'close',
    })
  } else if (eventType.startsWith('call.')) {
    await supabaseAdmin.from('activities').insert({
      type: 'call', event_id: eventId, lead_id: leadId,
      client_id: enrichment.clientId, payload, source: 'close',
    })
  } else if (eventType.startsWith('lead.')) {
    await supabaseAdmin.from('leads').upsert({
      close_lead_id: leadId,
      client_id: enrichment.clientId,
      data: payload, updated_at: new Date().toISOString(),
    }, { onConflict: 'close_lead_id' })
  } else if (eventType.startsWith('opportunity.')) {
    await supabaseAdmin.from('activities').insert({
      type: 'opportunity', event_id: eventId, lead_id: leadId,
      client_id: enrichment.clientId, payload, source: 'close',
    })
  } else if (eventType.startsWith('activity.')) {
    await supabaseAdmin.from('activities').insert({
      type: 'custom_activity', event_id: eventId, lead_id: leadId,
      client_id: enrichment.clientId, payload, source: 'close',
    })
  } else {
    // Full sync for unrecognized types
    await supabaseAdmin.from('activities').insert({
      type: 'close_sync', event_id: eventId, lead_id: leadId,
      client_id: enrichment.clientId, payload, source: 'close',
    })
  }
}
