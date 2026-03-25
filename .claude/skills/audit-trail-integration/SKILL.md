---
name: "Audit Trail Integration"
description: "Wire automation events into the existing audit_log table from migration 012 — every webhook received, handler execution, retry, and replay gets an audit entry. Use when adding audit logging to new pipeline steps."
---

# Audit Trail Integration

## What This Skill Does

Connects the automation pipeline to the existing `audit_log` table (created in migration 012). Ensures every significant pipeline action is recorded for compliance and debugging.

## Existing Table

`audit_log` from `supabase/migrations/012_audit_system.sql`

## Events to Audit

| Action | When |
|--------|------|
| `webhook.received` | New webhook event arrives |
| `webhook.processed` | Handler completes successfully |
| `webhook.failed` | Handler fails, enters DLQ |
| `webhook.retried` | Retry scheduler picks up event |
| `webhook.replayed` | Manual replay via `/api/automation/replay` |
| `circuit_breaker.opened` | Circuit breaker trips |
| `circuit_breaker.closed` | Circuit breaker recovers |

## Implementation

Use `logPipelineStep()` from `lib/automation-logger.ts` for the automation-specific log, then also write to `audit_log` for the system-wide trail:

```ts
await supabaseAdmin.from('audit_log').insert({
  action: 'webhook.received',
  entity_type: 'webhook',
  entity_id: eventId,
  metadata: { source, eventType },
})
```
