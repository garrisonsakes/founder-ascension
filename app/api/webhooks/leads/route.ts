import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'
import { isDuplicate } from '@/lib/webhook-dedup'
import { validatePayload, InboundLeadSchema } from '@/lib/webhook-validate'
import { enrichEvent } from '@/lib/webhook-enrich'
import { checkRateLimit } from '@/lib/webhook-rate-limiter'
import { logPipelineStep } from '@/lib/automation-logger'
import { logWebhookFailure } from '@/lib/webhook-retry'

/**
 * POST /api/webhooks/leads
 * Inbound lead webhook — accepts leads from external forms/landing pages.
 */
export async function POST(req: NextRequest) {
  let body: Record<string, unknown>
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 })
  }

  const eventId = (body.event_id ?? `lead-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`) as string

  await logPipelineStep(eventId, 'received', 'inbound-lead-webhook')

  // 1. Rate limit
  const source = (body.source ?? req.headers.get('x-webhook-source') ?? 'unknown') as string
  const rl = checkRateLimit(source)
  if (!rl.allowed) {
    return NextResponse.json(
      { error: 'Rate limited' },
      { status: 429, headers: { 'Retry-After': String(rl.retryAfter) } },
    )
  }

  // 2. Dedup
  if (await isDuplicate(eventId, 'inbound-lead')) {
    await logPipelineStep(eventId, 'deduplicated', 'dedup-filter')
    return NextResponse.json({ status: 'duplicate', eventId })
  }

  // 3. Validate
  const validation = validatePayload(InboundLeadSchema, body)
  if (!validation.success) {
    await logPipelineStep(eventId, 'validated', 'data-validator', { errors: validation.errors })
    return NextResponse.json({ error: 'Validation failed', details: validation.errors }, { status: 422 })
  }
  const lead = validation.data

  // 4. Enrich
  const enrichment = await enrichEvent(body)
  await logPipelineStep(eventId, 'enriched', 'enrichment', { clientId: enrichment.clientId })

  // 5. Process lead
  try {
    await supabaseAdmin.from('leads').insert({
      event_id: eventId,
      email: lead.email,
      name: lead.name ?? null,
      phone: lead.phone ?? null,
      source: lead.source ?? source,
      utm_source: lead.utm_source ?? null,
      utm_medium: lead.utm_medium ?? null,
      utm_campaign: lead.utm_campaign ?? null,
      client_id: enrichment.clientId ?? null,
      metadata: { ...lead.metadata, ...enrichment.metadata },
      created_at: new Date().toISOString(),
    })

    await logPipelineStep(eventId, 'handler_completed', 'lead-processor')
    return NextResponse.json({ status: 'processed', eventId })
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err)
    await logWebhookFailure('lead.inbound', eventId, body, msg)
    await logPipelineStep(eventId, 'handler_failed', 'lead-processor', { error: msg })
    return NextResponse.json({ error: 'Processing failed' }, { status: 500 })
  }
}
