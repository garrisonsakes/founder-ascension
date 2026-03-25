---
name: "Webhook Deduplication"
description: "Idempotency layer for all inbound webhooks — prevents duplicate event processing using a Supabase-backed idempotency table. Use when adding dedup to a new webhook handler or troubleshooting duplicate events."
---

# Webhook Deduplication

## What This Skill Does

Provides an idempotency guard that prevents the same webhook event from being processed twice. Uses a `webhook_idempotency` table in Supabase with the event ID as a unique constraint.

## Files

| File | Purpose |
|------|---------|
| `lib/webhook-dedup.ts` | `isDuplicate(eventId, source)`, `clearIdempotency(eventId)` |
| `supabase/migrations/014_webhook_idempotency.sql` | Table with `event_id` UNIQUE constraint |

## Usage in Webhook Handlers

```ts
import { isDuplicate } from '@/lib/webhook-dedup'

// Early in the handler, after parsing:
if (await isDuplicate(eventId, 'close')) {
  return NextResponse.json({ status: 'duplicate' })
}
```

## Behavior

- **First encounter**: Inserts row, returns `false` (not duplicate)
- **Subsequent**: Insert fails with unique violation (23505), returns `true`
- **Fail open**: If insert errors for other reasons, returns `false` (process anyway)
- **Replay support**: `clearIdempotency(eventId)` removes the record so events can be re-processed

## Migration

Table: `webhook_idempotency` with columns: `event_id` (PK), `source`, `processed_at`, `created_at`
