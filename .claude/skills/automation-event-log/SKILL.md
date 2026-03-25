---
name: "Automation Event Log"
description: "Step-by-step pipeline logging for webhook automation — tracks every processing step with timestamps and metadata. Use when adding logging to new pipeline steps or querying pipeline history."
---

# Automation Event Log

## What This Skill Does

Logs every step of webhook processing to the `automation_events` table for observability and debugging.

## Files

| File | Purpose |
|------|---------|
| `lib/automation-logger.ts` | `logPipelineStep()`, `withLogging()` |
| `supabase/migrations/015_automation_events.sql` | `automation_events` table |

## Pipeline Steps

`received` → `deduplicated` → `validated` → `enriched` → `rate_limit_passed` → `routed` → `handler_started` → `handler_completed` / `handler_failed` → `error_routed` → `retry_scheduled` → `replayed` → `archived`

## Usage

```ts
import { logPipelineStep, withLogging } from '@/lib/automation-logger'

// Direct logging
await logPipelineStep(eventId, 'received', 'close-webhook', { eventType })

// Wrap a handler with automatic start/complete/failed logging
const result = await withLogging(eventId, 'note-handler', async () => {
  return processNote(payload)
})
```

## Non-blocking

All logging is fire-and-forget — errors are caught and logged to console but never thrown.
