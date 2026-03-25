---
name: "Outbound Cron Orchestration"
description: "All 7 cron jobs powering the outbound system — sequence processor, lead scorer, analytics rollup, Instantly sync, enrichment processor, indoctrination processor, retry webhooks. Use when modifying schedules or adding new crons."
---

# Outbound Cron Orchestration

## Cron Jobs

| Route | Schedule | Purpose |
|-------|----------|---------|
| `/api/cron/sequence-processor` | Every 15 min | Process due sequence steps via Instantly |
| `/api/cron/lead-scorer` | Every 6 hours | Re-score leads with new engagement data |
| `/api/cron/outbound-analytics-rollup` | Daily | Aggregate metrics into rollup table |
| `/api/cron/instantly-sync` | Hourly | Pull campaign stats from Instantly API |
| `/api/cron/enrichment-processor` | Every 30 min | Enrich new leads via Apollo/Clay |
| `/api/cron/indoctrination-processor` | Every 15 min | Process pre-call + post-call nurture emails |
| `/api/cron/retry-webhooks` | Every 5 min | Retry failed webhook events |

## Pattern
All crons: `export const dynamic = 'force-dynamic'`, GET handler, batch processing, return JSON summary.
