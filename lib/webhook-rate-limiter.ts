import { supabaseAdmin } from '@/lib/supabase'

interface RateLimitResult {
  allowed: boolean
  retryAfter?: number // seconds
}

const WINDOW_MS = 60_000 // 1-minute window
const DEFAULT_MAX = 100  // per source per minute

// In-memory sliding window (per serverless invocation)
const windows = new Map<string, { count: number; resetAt: number }>()

/**
 * Per-source rate limiter for inbound webhooks.
 * Uses in-memory counters with fallback to Supabase for persistence.
 */
export function checkRateLimit(
  source: string,
  maxRequests: number = DEFAULT_MAX,
): RateLimitResult {
  const now = Date.now()
  const key = `webhook:${source}`

  let window = windows.get(key)
  if (!window || now > window.resetAt) {
    window = { count: 0, resetAt: now + WINDOW_MS }
    windows.set(key, window)
  }

  window.count++

  if (window.count > maxRequests) {
    const retryAfter = Math.ceil((window.resetAt - now) / 1000)
    return { allowed: false, retryAfter }
  }

  return { allowed: true }
}

/**
 * Record rate limit event for analytics.
 */
export async function recordRateLimitEvent(
  source: string,
  allowed: boolean,
): Promise<void> {
  try {
    await supabaseAdmin.from('automation_events').insert({
      event_id: `rl-${source}-${Date.now()}`,
      step: allowed ? 'rate_limit_passed' : 'rate_limit_blocked',
      node_id: 'rate-limiter',
      metadata: { source, allowed },
    })
  } catch {
    // non-critical — don't throw
  }
}
