import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'
import { clearIdempotency } from '@/lib/webhook-dedup'
import { logPipelineStep } from '@/lib/automation-logger'

/**
 * POST /api/automation/replay
 * Re-process a failed webhook event by ID.
 * Body: { eventId: string }
 */
export async function POST(req: NextRequest) {
  const { eventId } = await req.json()
  if (!eventId) {
    return NextResponse.json({ error: 'eventId required' }, { status: 400 })
  }

  // Fetch the failed event
  const { data: failure } = await supabaseAdmin
    .from('webhook_failures')
    .select('*')
    .eq('event_id', eventId)
    .maybeSingle()

  if (!failure) {
    return NextResponse.json({ error: 'Event not found' }, { status: 404 })
  }

  // Clear idempotency so the event can be re-processed
  await clearIdempotency(eventId)

  // Log replay
  await logPipelineStep(eventId, 'replayed', 'event-replay', {
    originalError: failure.error_message,
    retryCount: failure.retry_count,
  })

  // Mark the failure as resolved (replay counts as a new attempt)
  await supabaseAdmin.from('webhook_failures')
    .update({ resolved: true, resolved_at: new Date().toISOString() })
    .eq('event_id', eventId)

  return NextResponse.json({
    success: true,
    eventId,
    message: 'Event cleared for replay. It will be re-processed on next webhook or manual trigger.',
  })
}
