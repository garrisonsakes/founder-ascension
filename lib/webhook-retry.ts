import { supabaseAdmin } from '@/lib/supabase'

interface WebhookFailure {
  event_type: string
  event_id: string
  payload: Record<string, unknown>
  error_message: string
  retry_count: number
  next_retry_at: string | null
}

/**
 * Log a failed webhook event for later retry.
 * Creates a dead-letter entry in the webhook_failures table.
 */
export async function logWebhookFailure(
  eventType: string,
  eventId: string,
  payload: Record<string, unknown>,
  errorMessage: string
): Promise<void> {
  try {
    // Calculate next retry: 5 minutes from now
    const nextRetry = new Date(Date.now() + 5 * 60 * 1000).toISOString()

    await supabaseAdmin.from('webhook_failures').upsert({
      event_id: eventId,
      event_type: eventType,
      payload,
      error_message: errorMessage,
      retry_count: 0,
      next_retry_at: nextRetry,
      resolved: false,
    }, { onConflict: 'event_id' })
  } catch (err) {
    // If even the logging fails, just console.error — don't throw
    console.error('Failed to log webhook failure:', err)
  }
}

/**
 * Mark a webhook failure as resolved after successful retry.
 */
export async function resolveWebhookFailure(eventId: string): Promise<void> {
  try {
    await supabaseAdmin.from('webhook_failures')
      .update({ resolved: true, resolved_at: new Date().toISOString() })
      .eq('event_id', eventId)
  } catch (err) {
    console.error('Failed to resolve webhook failure:', err)
  }
}

/**
 * Get pending webhook failures that are due for retry.
 * Returns up to 10 failures at a time.
 */
export async function getPendingRetries(): Promise<WebhookFailure[]> {
  const { data } = await supabaseAdmin
    .from('webhook_failures')
    .select('*')
    .eq('resolved', false)
    .lt('next_retry_at', new Date().toISOString())
    .lt('retry_count', 5) // max 5 retries
    .order('next_retry_at', { ascending: true })
    .limit(10)

  return (data || []) as WebhookFailure[]
}

/**
 * Increment retry count and schedule next retry with exponential backoff.
 */
export async function scheduleRetry(eventId: string, currentRetryCount: number): Promise<void> {
  // Exponential backoff: 5min, 15min, 45min, 2hr, 6hr
  const backoffMinutes = [5, 15, 45, 120, 360]
  const delay = backoffMinutes[Math.min(currentRetryCount, backoffMinutes.length - 1)]
  const nextRetry = new Date(Date.now() + delay * 60 * 1000).toISOString()

  await supabaseAdmin.from('webhook_failures')
    .update({
      retry_count: currentRetryCount + 1,
      next_retry_at: nextRetry,
    })
    .eq('event_id', eventId)
}
