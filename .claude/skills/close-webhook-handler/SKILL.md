---
name: "Close.com Webhook Handler"
description: "Close.com webhook receiver — signature verification, dedup, validation, enrichment, rate limiting, circuit breaker, then routes to Close Event Router. Use when modifying Close.com webhook processing or adding new Close event types."
---

# Close.com Webhook Handler

## What This Skill Does

Receives webhook events from Close.com CRM and processes them through the full pipeline: signature verify → rate limit → dedup → validate → circuit breaker check → enrich → route.

## File

`app/api/webhooks/close/route.ts`

## Pipeline Flow

1. **Signature verification** — HMAC-SHA256 using `CLOSE_WEBHOOK_SECRET`
2. **Rate limiting** — Per-source via `checkRateLimit('close.com')`
3. **Deduplication** — Via `isDuplicate(eventId, 'close')`
4. **Validation** — Via `validatePayload(WebhookEnvelopeSchema, ...)`
5. **Circuit breaker** — Via `closeBreaker.canExecute()`
6. **Enrichment** — Via `enrichEvent(payload)`
7. **Routing** — Dispatches by event type prefix to appropriate DB writes

## Event Type Routing

| Prefix | Handler | Target Table |
|--------|---------|-------------|
| `note.*` | Note Handler | `activities` |
| `call.*` | Call Handler | `activities` |
| `lead.*` | Lead Handler | `leads` |
| `opportunity.*` | Opportunity Auth | `activities` |
| `activity.*` | Custom Activity | `activities` |
| Other | Full Close Sync | `activities` |

## Environment Variables

- `CLOSE_WEBHOOK_SECRET` — HMAC signing secret from Close.com
