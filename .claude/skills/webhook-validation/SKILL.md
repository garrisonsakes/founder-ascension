---
name: "Webhook Validation"
description: "Zod schema validation at webhook boundaries — typed schemas for Close.com, inbound leads, and generic webhook envelopes. Use when adding validation to a new webhook source or updating payload schemas."
---

# Webhook Validation

## What This Skill Does

Validates webhook payloads using Zod schemas before they enter the processing pipeline. Rejects malformed payloads with structured error responses.

## File

`lib/webhook-validate.ts`

## Available Schemas

| Schema | Events |
|--------|--------|
| `WebhookEnvelopeSchema` | Generic envelope: `event_id`, `event_type`, `payload` |
| `CloseNoteSchema` | `note.created`, `note.updated`, `note.deleted` |
| `CloseCallSchema` | `call.*` events with direction, duration, disposition |
| `CloseLeadSchema` | `lead.*` events with contacts, status |
| `CloseOpportunitySchema` | `opportunity.*` events with value, status |
| `CloseActivitySchema` | `activity.*` custom activity events |
| `InboundLeadSchema` | External lead submissions: email, name, UTM params |

## Usage

```ts
import { validatePayload, InboundLeadSchema } from '@/lib/webhook-validate'

const result = validatePayload(InboundLeadSchema, body)
if (!result.success) {
  return NextResponse.json({ error: 'Validation failed', details: result.errors }, { status: 422 })
}
const lead = result.data // fully typed
```

## Adding a New Schema

1. Define Zod schema in `webhook-validate.ts`
2. Export the schema and its inferred type
3. Use `validatePayload(schema, data)` in the handler
