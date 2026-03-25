---
name: "Outbound Analytics Engine"
description: "Dashboard KPIs, time series charts, conversion funnels, and daily rollup aggregation. Use when adding new metrics or modifying analytics calculations."
---

# Outbound Analytics Engine

## What This Skill Does
Computes all outbound metrics: dashboard KPIs, time series data for charts, conversion funnel calculations, and daily rollup aggregation.

## Files
| File | Purpose |
|------|---------|
| `lib/outbound/analytics.ts` | `getDashboardKPIs()`, `getTimeSeries()`, `getFunnelData()` |
| `app/api/admin/analytics/route.ts` | KPIs endpoint |
| `app/api/admin/analytics/timeseries/route.ts` | Chart data endpoint |
| `app/api/admin/analytics/funnel/route.ts` | Funnel data endpoint |
| `app/api/cron/outbound-analytics-rollup/route.ts` | Daily rollup cron |

## KPIs
Emails sent (today/week/month), reply rate, positive reply rate, calls booked (week/month), bounce rate, active sequences, pipeline leads
