---
name: "Webhook Rate Limiter"
description: "Per-source rate limiting for inbound webhooks — in-memory sliding window with 429 responses and Retry-After headers. Use when adding rate limiting to a new webhook endpoint or adjusting limits."
---

# Webhook Rate Limiter

## What This Skill Does

Protects webhook endpoints from abuse with per-source rate limiting. Uses a 1-minute sliding window with configurable max requests per source.

## File

`lib/webhook-rate-limiter.ts`

## Usage

```ts
import { checkRateLimit } from '@/lib/webhook-rate-limiter'

const rl = checkRateLimit('close.com', 100) // 100 req/min
if (!rl.allowed) {
  return NextResponse.json(
    { error: 'Rate limited' },
    { status: 429, headers: { 'Retry-After': String(rl.retryAfter) } },
  )
}
```

## Configuration

- Default: 100 requests per source per minute
- Window: 60 seconds (sliding)
- In-memory counters (reset per serverless cold start)
- `recordRateLimitEvent()` logs to `automation_events` for analytics
