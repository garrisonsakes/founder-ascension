---
name: "Webhook Router"
description: "Generic event router with fan-out — pattern-match event types to one or more handlers with concurrent execution. Use when building new event routing logic or adding handler registrations."
---

# Webhook Router

## What This Skill Does

Provides a `WebhookRouter` class that routes events to handlers based on event type pattern matching. Supports fan-out (one event triggers multiple handlers) with concurrent execution.

## File

`lib/webhook-router.ts`

## Usage

```ts
import { WebhookRouter } from '@/lib/webhook-router'

const router = new WebhookRouter()
  .on('note', handleNote)           // matches 'note' and 'note.*'
  .on('call', handleCall)
  .on(/lead\.(created|updated)/, handleLead, syncToAnalytics)  // fan-out
  .otherwise(handleUnknown)

const { matched, errors } = await router.route(eventType, payload, metadata)
```

## Pattern Matching

- **String**: Exact match OR prefix match with `.` separator (`'note'` matches `'note.created'`)
- **RegExp**: Full regex test against event type
- **Fan-out**: Multiple handlers per pattern, all run concurrently via `Promise.allSettled`

## Error Handling

Returns `{ matched: number, errors: Error[] }` — caller decides whether to log, retry, or alert.
