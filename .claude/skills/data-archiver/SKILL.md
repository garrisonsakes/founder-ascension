---
name: "Data Archiver"
description: "Lifecycle management for automation data — archives resolved webhook failures after 30 days, prunes old events after 90 days. Use when modifying retention policies or archival behavior."
---

# Data Archiver

## What This Skill Does

Cron endpoint that manages data lifecycle for the automation pipeline:
1. Archives resolved `webhook_failures` older than 30 days to `webhook_failures_archive`
2. Prunes `automation_events` older than 90 days

## Files

| File | Purpose |
|------|---------|
| `app/api/cron/archive-automation/route.ts` | Cron endpoint |
| `supabase/migrations/018_webhook_failures_archive.sql` | Archive table |

## Retention Policies

| Table | Retention | Action |
|-------|-----------|--------|
| `webhook_failures` (resolved) | 30 days | Move to archive |
| `automation_events` | 90 days | Delete |
| `webhook_failures_archive` | Indefinite | Long-term storage |

## Triggering

`GET /api/cron/archive-automation` — run daily via Vercel cron or external scheduler.
