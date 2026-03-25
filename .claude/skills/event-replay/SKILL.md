---
name: "Event Replay"
description: "API endpoint to re-process failed webhook events through the full pipeline. Use when building replay UI, adding replay triggers, or modifying replay behavior."
---

# Event Replay

## What This Skill Does

Provides an API to replay failed webhook events. Clears the idempotency record, marks the failure as resolved, and logs the replay action.

## File

`app/api/automation/replay/route.ts`

## API

```
POST /api/automation/replay
Body: { "eventId": "evt_abc123" }
```

## Flow

1. Fetch failed event from `webhook_failures` by `event_id`
2. Clear idempotency record via `clearIdempotency(eventId)`
3. Log replay step to `automation_events`
4. Mark original failure as resolved
5. Event will be re-processed on next webhook delivery or manual trigger
