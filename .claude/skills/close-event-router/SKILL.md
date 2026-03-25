---
name: "Close Event Router"
description: "Routes validated Close.com events to the correct handler — Note Handler, Call Handler, Lead Handler, Full Close Sync, Custom Activity Handler. Use when adding new Close.com event types or modifying routing logic."
---

# Close Event Router

## What This Skill Does

The routing logic inside the Close.com webhook handler. Takes validated, enriched Close events and dispatches to the correct handler based on event type prefix.

## Routes

| Event Prefix | Handler | Action |
|-------------|---------|--------|
| `note.*` | Note Handler | Insert to `activities` with type='note' |
| `call.*` | Call Handler | Insert to `activities` with type='call' |
| `lead.*` | Lead Handler | Upsert to `leads` by `close_lead_id` |
| `opportunity.*` | Opportunity Auth | Insert to `activities` with type='opportunity' |
| `activity.*` | Custom Activity | Insert to `activities` with type='custom_activity' |
| Unrecognized | Full Close Sync | Insert to `activities` with type='close_sync' |

## Data Flow

All handlers receive:
- `eventType` — The Close.com event type string
- `eventId` — Unique event identifier
- `payload` — Full event payload from Close
- `enrichment` — Resolved client ID, practitioner ID, metadata

All handlers write to either `activities` (indexed by `event_id`, `lead_id`, `client_id`) or `leads` (upserted by `close_lead_id`).
