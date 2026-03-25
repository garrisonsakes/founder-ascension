---
name: "Lead Processor"
description: "Central lead processing node — normalizes leads from multiple sources (webhook, created, uploaded), determines routing, dispatches to handlers. Use when modifying how leads are processed or adding new lead sources."
---

# Lead Processor

## What This Skill Does

The Lead Processor is the central routing node for all lead-related events. It receives leads from three sources (Inbound Lead Webhook, Lead Created, Lead Uploaded) and determines which handlers need to fire.

## Data Flow

```
Inbound Lead Webhook ──→ Dedup → Validate → Enrich ──→ Lead Processor
Lead Created ──────────────────────────────────────────→ Lead Processor
Lead Uploaded ─────────────────────────────────────────→ Lead Processor
                                                              │
                                        ┌─────────────────────┼─────────────┐
                                        ▼                     ▼             ▼
                                  Note Handler         Call Handler   Lead Handler
                                        │                     │             │
                                        ▼                     ▼             ▼
                                  Activity DB           Activity DB     Lead DB
```

## Processing Steps

1. Normalize lead data (consistent field names across sources)
2. Determine which handlers apply based on lead source and data
3. Dispatch to handlers concurrently
4. Write to Lead DB
5. Log completion to `automation_events`

## Integration

The lead processor is implemented inline within the webhook handlers (`app/api/webhooks/leads/route.ts`). For Lead Created and Lead Uploaded events, the same logic applies via their respective entry points.
