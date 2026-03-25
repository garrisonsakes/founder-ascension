---
name: "Failure Alerting"
description: "System-level failure notifications via email/Slack — triggered when retry thresholds are exceeded, circuit breakers open, or health degrades. Use when configuring alert thresholds or adding new notification channels."
---

# Failure Alerting

## What This Skill Does

Sends system-level alerts when automation pipeline issues are detected. Extends the existing `lib/notifications.ts` with admin-facing alerts.

## Alert Triggers

| Trigger | Condition |
|---------|-----------|
| Retry exhausted | Event exceeds max retry count |
| Circuit breaker opened | Service circuit trips to OPEN |
| Health degraded | `/api/automation/health` returns unhealthy |
| Queue overflow | Pending retry count exceeds 100 |

## Implementation

Extend `lib/notifications.ts` with:

```ts
export async function alertAdmin(subject: string, detail: string): Promise<void> {
  await sendEmail({
    to: process.env.ADMIN_ALERT_EMAIL!,
    subject: `[AUTOMATION ALERT] ${subject}`,
    text: detail,
  })
}
```

## Channels

- **Email**: Via Resend (existing `sendEmail` from `lib/notifications.ts`)
- **Slack**: Optional webhook via `SLACK_WEBHOOK_URL` env var
