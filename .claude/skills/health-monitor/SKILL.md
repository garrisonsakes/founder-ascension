---
name: "Health Monitor"
description: "Pipeline health check endpoint — aggregates Supabase connectivity, webhook failure rates, circuit breaker states, and queue depth into a single status. Use when checking pipeline health or building monitoring dashboards."
---

# Health Monitor

## What This Skill Does

Provides a single health check endpoint that aggregates multiple system checks into an overall pipeline health status.

## File

`app/api/automation/health/route.ts`

## API

```
GET /api/automation/health
```

Returns:
```json
{
  "status": "healthy" | "degraded" | "unhealthy",
  "checks": {
    "supabase": { "ok": true },
    "failureRate": { "ok": true, "detail": "3 unresolved failures in last hour" },
    "queueDepth": { "ok": true, "detail": "12 pending retries" },
    "circuitBreakers": { "ok": true, "detail": "All circuits closed" }
  }
}
```

## Health Rules

- **healthy**: All checks pass
- **degraded**: Some checks failing
- **unhealthy**: Critical checks failing (Supabase down, >50 failures/hr)
