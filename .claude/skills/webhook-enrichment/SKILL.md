---
name: "Webhook Enrichment"
description: "Data enrichment pipeline for webhook events — resolves clients by email, attaches metadata, prepares context for routing. Use when adding enrichment steps or modifying how webhook data is resolved before processing."
---

# Webhook Enrichment

## What This Skill Does

Runs a sequence of enrichment steps on webhook payloads before they reach handlers. Resolves foreign keys (client by email, practitioner by assignment) and attaches source metadata.

## File

`lib/webhook-enrich.ts`

## Enrichment Steps

1. **Resolve client by email** — Extracts email from payload (top-level or nested Close.com contacts), queries `clients` table
2. **Resolve by lead_id** — Falls back to Close.com lead ID if no client match
3. **Attach source info** — Copies `source`, `utm_source` to metadata

## Usage

```ts
import { enrichEvent } from '@/lib/webhook-enrich'

const enrichment = await enrichEvent(payload)
// enrichment.clientId, enrichment.practitionerId, enrichment.metadata
```

## Extending

Add new enrichment steps inside `enrichEvent()`. Each step reads from `payload` and writes to the `EnrichmentContext` object. Steps run sequentially — each can use context from prior steps.
