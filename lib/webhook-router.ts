export type HandlerFn = (
  eventType: string,
  payload: Record<string, unknown>,
  metadata?: Record<string, unknown>,
) => Promise<void>

interface RouteRule {
  pattern: string | RegExp
  handlers: HandlerFn[]
}

/**
 * Generic event router with fan-out.
 * Routes events to one or more handlers based on event type pattern matching.
 */
export class WebhookRouter {
  private rules: RouteRule[] = []
  private fallback?: HandlerFn

  /** Register handlers for an event type pattern. */
  on(pattern: string | RegExp, ...handlers: HandlerFn[]): this {
    this.rules.push({ pattern, handlers })
    return this
  }

  /** Fallback handler when no pattern matches. */
  otherwise(handler: HandlerFn): this {
    this.fallback = handler
    return this
  }

  /**
   * Route an event. Runs all matching handlers concurrently (fan-out).
   * Returns the count of handlers that executed.
   */
  async route(
    eventType: string,
    payload: Record<string, unknown>,
    metadata?: Record<string, unknown>,
  ): Promise<{ matched: number; errors: Error[] }> {
    const matched: HandlerFn[] = []

    for (const rule of this.rules) {
      const match = typeof rule.pattern === 'string'
        ? eventType === rule.pattern || eventType.startsWith(rule.pattern + '.')
        : rule.pattern.test(eventType)

      if (match) matched.push(...rule.handlers)
    }

    if (matched.length === 0 && this.fallback) {
      matched.push(this.fallback)
    }

    const errors: Error[] = []
    const results = await Promise.allSettled(
      matched.map(fn => fn(eventType, payload, metadata)),
    )

    for (const r of results) {
      if (r.status === 'rejected') {
        errors.push(r.reason instanceof Error ? r.reason : new Error(String(r.reason)))
      }
    }

    return { matched: matched.length, errors }
  }
}
