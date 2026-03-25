import { NextResponse } from 'next/server'
import { getPendingRetries, scheduleRetry, resolveWebhookFailure } from '@/lib/webhook-retry'
import { CircuitBreaker } from '@/lib/circuit-breaker'
import { logPipelineStep } from '@/lib/automation-logger'

export const dynamic = 'force-dynamic'

/**
 * GET /api/cron/retry-webhooks
 * Cron-based retry processor — picks up pending retries, respects circuit breakers.
 */
export async function GET() {
  const retries = await getPendingRetries()
  const results: Array<{ eventId: string; status: string }> = []

  for (const retry of retries) {
    // Check circuit breaker for the source
    const source = retry.event_type.split('.')[0] ?? 'unknown'
    const breaker = new CircuitBreaker(source)

    if (!(await breaker.canExecute())) {
      results.push({ eventId: retry.event_id, status: 'skipped_circuit_open' })
      continue
    }

    // Check for poison pill (same error 3+ times)
    if (retry.retry_count >= 3) {
      await logPipelineStep(retry.event_id, 'error_routed', 'retry-scheduler', {
        reason: 'poison_pill',
        retryCount: retry.retry_count,
      })
      results.push({ eventId: retry.event_id, status: 'poison_pill_detected' })
      continue
    }

    // Schedule next retry
    await scheduleRetry(retry.event_id, retry.retry_count)
    await logPipelineStep(retry.event_id, 'retry_scheduled', 'retry-scheduler', {
      retryCount: retry.retry_count + 1,
    })
    results.push({ eventId: retry.event_id, status: 'retry_scheduled' })
  }

  return NextResponse.json({ processed: results.length, results })
}
