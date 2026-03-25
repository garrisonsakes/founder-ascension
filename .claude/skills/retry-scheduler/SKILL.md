---
name: "Retry Scheduler"
description: "Cron-based retry processor for failed webhook events — respects circuit breakers, detects poison pills, schedules retries with exponential backoff. Use when modifying retry logic or cron schedule."
---

# Retry Scheduler

## What This Skill Does

A cron endpoint that picks up pending webhook retries from the `webhook_failures` table, checks circuit breaker state before retrying, and detects poison pill events.

## File

`app/api/cron/retry-webhooks/route.ts`

## Behavior

1. Fetch pending retries via `getPendingRetries()`
2. For each retry:
   - Check circuit breaker for the source service
   - Skip if circuit is OPEN
   - Detect poison pills (3+ retries)
   - Schedule next retry with `scheduleRetry()`
   - Log to `automation_events`
3. Return summary of actions taken

## Triggering

Call `GET /api/cron/retry-webhooks` on a schedule (every 5 minutes via Vercel cron or external scheduler).
