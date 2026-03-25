import { z } from 'zod'

// ── Base webhook envelope ───────────────────────────────────────────────────

export const WebhookEnvelopeSchema = z.object({
  event_id: z.string().min(1),
  event_type: z.string().min(1),
  timestamp: z.string().datetime().optional(),
  payload: z.record(z.string(), z.unknown()),
})

export type WebhookEnvelope = z.infer<typeof WebhookEnvelopeSchema>

// ── Close.com event schemas ─────────────────────────────────────────────────

export const CloseNoteSchema = z.object({
  event_id: z.string(),
  event_type: z.literal('note.created').or(z.literal('note.updated')).or(z.literal('note.deleted')),
  payload: z.object({
    id: z.string(),
    lead_id: z.string(),
    note: z.string().optional(),
    created_by: z.string().optional(),
  }),
})

export const CloseCallSchema = z.object({
  event_id: z.string(),
  event_type: z.string().startsWith('call.'),
  payload: z.object({
    id: z.string(),
    lead_id: z.string(),
    direction: z.enum(['inbound', 'outbound']).optional(),
    duration: z.number().optional(),
    disposition: z.string().optional(),
  }),
})

export const CloseLeadSchema = z.object({
  event_id: z.string(),
  event_type: z.string().startsWith('lead.'),
  payload: z.object({
    id: z.string(),
    display_name: z.string().optional(),
    status_id: z.string().optional(),
    contacts: z.array(z.object({
      id: z.string(),
      emails: z.array(z.object({ email: z.string().email() })).optional(),
    })).optional(),
  }),
})

export const CloseOpportunitySchema = z.object({
  event_id: z.string(),
  event_type: z.string().startsWith('opportunity.'),
  payload: z.object({
    id: z.string(),
    lead_id: z.string(),
    value: z.number().optional(),
    status_type: z.string().optional(),
  }),
})

export const CloseActivitySchema = z.object({
  event_id: z.string(),
  event_type: z.string().startsWith('activity.'),
  payload: z.object({
    id: z.string(),
    lead_id: z.string(),
    _type: z.string().optional(),
  }),
})

// ── Inbound lead schema ─────────────────────────────────────────────────────

export const InboundLeadSchema = z.object({
  event_id: z.string().optional(),
  email: z.string().email(),
  name: z.string().optional(),
  phone: z.string().optional(),
  source: z.string().optional(),
  utm_source: z.string().optional(),
  utm_medium: z.string().optional(),
  utm_campaign: z.string().optional(),
  metadata: z.record(z.string(), z.unknown()).optional(),
})

export type InboundLead = z.infer<typeof InboundLeadSchema>

// ── Validation helper ───────────────────────────────────────────────────────

export function validatePayload<T>(
  schema: z.ZodSchema<T>,
  data: unknown,
): { success: true; data: T } | { success: false; errors: string[] } {
  const result = schema.safeParse(data)
  if (result.success) return { success: true, data: result.data }
  return {
    success: false,
    errors: result.error.issues.map(i => `${i.path.join('.')}: ${i.message}`),
  }
}
