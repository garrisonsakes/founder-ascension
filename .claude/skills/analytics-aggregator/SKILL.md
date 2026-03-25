---
name: "Analytics Aggregator"
description: "Hourly/daily rollup of automation pipeline metrics — event counts, success rates, error rates, average durations per node. Use when building analytics dashboards or modifying aggregation logic."
---

# Analytics Aggregator

## What This Skill Does

Cron endpoint that aggregates raw `automation_events` into hourly metric rollups stored in the `automation_metrics` table.

## Files

| File | Purpose |
|------|---------|
| `app/api/cron/aggregate-metrics/route.ts` | Cron endpoint |
| `supabase/migrations/017_automation_metrics.sql` | `automation_metrics` table |

## Aggregation

Groups events by `node_id` for the prior hour. Calculates:
- Total event count
- Success count (total - errors)
- Error count (`handler_failed` + `error_routed`)
- Average duration (from `duration_ms` where available)

## Triggering

`GET /api/cron/aggregate-metrics` — run hourly via Vercel cron or external scheduler.
