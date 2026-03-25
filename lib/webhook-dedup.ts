import { supabaseAdmin } from '@/lib/supabase'

/**
 * Idempotency guard — returns true if the event has already been processed.
 * Inserts a row on first encounter; returns conflict on duplicates.
 */
export async function isDuplicate(eventId: string, source: string): Promise<boolean> {
  const { error } = await supabaseAdmin
    .from('webhook_idempotency')
    .insert({ event_id: eventId, source, processed_at: new Date().toISOString() })

  // 23505 = unique_violation → duplicate
  if (error?.code === '23505') return true
  if (error) {
    console.error('[dedup] Insert error:', error)
    return false // fail open — better to process a dup than drop an event
  }
  return false
}

/**
 * Remove idempotency record (used when replaying events).
 */
export async function clearIdempotency(eventId: string): Promise<void> {
  await supabaseAdmin
    .from('webhook_idempotency')
    .delete()
    .eq('event_id', eventId)
}
