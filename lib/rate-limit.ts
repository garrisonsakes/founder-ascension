/**
 * In-memory rate limiter for Next.js API routes.
 * Uses a sliding window per IP. Resets on server restart (acceptable for this scale).
 * For persistent rate limiting across instances, swap the Map for Vercel KV.
 */

interface Window {
  count: number
  reset: number
}

const store = new Map<string, Window>()

// Clean up expired windows every 5 minutes to prevent memory growth
if (typeof setInterval !== 'undefined') {
  setInterval(() => {
    const now = Date.now()
    for (const [key, window] of store.entries()) {
      if (window.reset < now) store.delete(key)
    }
  }, 5 * 60 * 1000)
}

/**
 * Returns true if the request should be rate-limited (too many requests).
 * @param identifier — typically the IP address
 * @param limit — max requests allowed per window
 * @param windowMs — window duration in milliseconds
 */
export function isRateLimited(
  identifier: string,
  limit: number = 10,
  windowMs: number = 60_000
): boolean {
  const now = Date.now()
  const key = identifier

  let window = store.get(key)

  if (!window || window.reset < now) {
    // Start a new window
    store.set(key, { count: 1, reset: now + windowMs })
    return false
  }

  window.count++

  if (window.count > limit) return true

  return false
}

/**
 * Extract the real client IP from Next.js request headers.
 * Handles Vercel's x-forwarded-for header.
 */
export function getClientIp(req: { headers: { get(name: string): string | null } }): string {
  const forwarded = req.headers.get('x-forwarded-for')
  if (forwarded) return forwarded.split(',')[0].trim()

  const realIp = req.headers.get('x-real-ip')
  if (realIp) return realIp

  return 'unknown'
}
