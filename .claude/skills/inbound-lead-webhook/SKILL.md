---
name: "Inbound Lead Webhook"
description: "Webhook receiver for external lead submissions — accepts leads from landing pages and forms with rate limiting, dedup, validation, and enrichment. Use when modifying lead intake or adding new lead sources."
---

# Inbound Lead Webhook

## What This Skill Does

Receives inbound leads from external forms and landing pages via POST webhook, validates with Zod, deduplicates, enriches, and writes to the `leads` table.

## File

`app/api/webhooks/leads/route.ts`

## API

```
POST /api/webhooks/leads
Content-Type: application/json

{
  "email": "jane@example.com",
  "name": "Jane Doe",
  "phone": "+1234567890",
  "source": "landing-page",
  "utm_source": "google",
  "utm_medium": "cpc",
  "utm_campaign": "spring-2026",
  "metadata": { "quiz_score": 85 }
}
```

## Pipeline

1. Rate limit by source
2. Dedup by event_id
3. Validate against `InboundLeadSchema` (email required)
4. Enrich (resolve existing client)
5. Insert into `leads` table
6. Log to `automation_events`

## Required Fields

- `email` — Must be valid email format

## Optional Fields

- `name`, `phone`, `source`, `utm_source`, `utm_medium`, `utm_campaign`, `metadata`
