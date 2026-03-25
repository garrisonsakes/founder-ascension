import { supabaseAdmin } from '@/lib/supabase'

export type PipelineStep =
  | 'received'
  | 'deduplicated'
  | 'validated'
  | 'enriched'
  | 'rate_limit_passed'
  | 'rate_limit_blocked'
  | 'routed'
  | 'handler_started'
  | 'handler_completed'
  | 'handler_failed'
  | 'error_routed'
  | 'retry_scheduled'
  | 'replayed'
  | 'archived'

/**
 * Log a pipeline step for a webhook event.
 * Non-blocking — errors are swallowed.
 */
export async function logPipelineStep(
  eventId: string,
  step: PipelineStep,
  nodeId: string,
  metadata?: Record<string, unknown>,
  durationMs?: number,
): Promise<void> {
  try {
    await supabaseAdmin.from('automation_events').insert({
      event_id: eventId,
      step,
      node_id: nodeId,
      duration_ms: durationMs ?? null,
      metadata: metadata ?? {},
    })
  } catch (err) {
    console.error('[automation-logger] Failed to log step:', step, err)
  }
}

/**
 * Wrap a handler function with automatic start/complete/failed logging.
 */
export function withLogging<T>(
  eventId: string,
  nodeId: string,
  fn: () => Promise<T>,
): Promise<T> {
  const start = Date.now()

  return fn()
    .then(async (result) => {
      await logPipelineStep(eventId, 'handler_completed', nodeId, undefined, Date.now() - start)
      return result
    })
    .catch(async (err) => {
      await logPipelineStep(eventId, 'handler_failed', nodeId, { error: String(err) }, Date.now() - start)
      throw err
    })
}
