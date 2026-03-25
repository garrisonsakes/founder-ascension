---
name: "Automation Status API"
description: "REST API powering the visual automation map — returns per-node health, throughput, error rate, and last event timestamp. Use when modifying what the map displays or how node health is calculated."
---

# Automation Status API

## What This Skill Does

Provides the real-time data feed for the visual automation map. Aggregates events from the last hour to calculate per-node health scores.

## File

`app/api/automation/status/route.ts`

## API

```
GET /api/automation/status
```

Returns array of `NodeStatus`:
```json
[
  {
    "nodeId": "lead-processor",
    "health": "healthy",
    "eventsPerHour": 42,
    "errorRate": 0.02,
    "lastEventAt": "2026-03-24T10:30:00Z"
  }
]
```

## Health Calculation

- **healthy**: error rate < 10%
- **degraded**: error rate 10-50%
- **unhealthy**: error rate > 50%
- **unknown**: no events in the last hour

## Data Source

Queries `automation_events` table for the last hour, grouped by `node_id`. Counts `handler_failed` and `error_routed` steps as errors.
