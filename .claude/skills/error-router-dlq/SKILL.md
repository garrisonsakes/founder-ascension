---
name: "Error Router / DLQ"
description: "Enhanced dead letter queue with configurable retry policies per event type, poison pill detection, and circuit breaker awareness. Use when modifying error handling, retry policies, or DLQ behavior for webhook failures."
---

# Error Router / DLQ

## What This Skill Does

Extends the base `lib/webhook-retry.ts` with advanced error routing: configurable retry policies per event type, poison pill detection (events that always fail), and integration with the circuit breaker.

## Files

| File | Purpose |
|------|---------|
| `lib/webhook-retry.ts` | Base DLQ: `logWebhookFailure`, `resolveWebhookFailure`, `getPendingRetries`, `scheduleRetry` |
| `supabase/migrations/013_webhook_failures.sql` | `webhook_failures` table |

## Existing Behavior

- Exponential backoff: 5min, 15min, 45min, 2hr, 6hr
- Max 5 retries
- Upsert on `event_id` (dedup within DLQ)
- `getPendingRetries()` fetches up to 10 due retries

## Enhancement Points

- Add per-event-type retry policies (e.g., `note.*` → 3 retries, `lead.*` → 5 retries)
- Detect poison pills: events failing 3+ times with the same error message
- Route to `alert-notifier` when max retries exceeded
- Skip retry when circuit breaker is OPEN for the event's source
