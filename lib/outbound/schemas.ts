import { z } from 'zod'

// ── Lead schemas ────────────────────────────────────────────────────────────

export const LeadCreateSchema = z.object({
  email: z.string().email(),
  first_name: z.string().optional(),
  last_name: z.string().optional(),
  company: z.string().optional(),
  title: z.string().optional(),
  linkedin_url: z.string().url().optional(),
  domain: z.string().optional(),
  revenue_tier: z.enum(['sub1M', '1M_3M', '3M_10M', '10M_50M', '50M_plus']).optional(),
  industry: z.string().optional(),
  employee_count: z.number().int().optional(),
  source: z.enum(['apollo', 'clay', 'csv', 'close', 'ghl', 'manual']),
  tags: z.array(z.string()).optional(),
  segment: z.string().optional(),
})

export const LeadCSVRowSchema = z.object({
  email: z.string().email(),
  first_name: z.string().optional(),
  last_name: z.string().optional(),
  company: z.string().optional(),
  title: z.string().optional(),
  linkedin_url: z.string().optional(),
  revenue_tier: z.string().optional(),
  industry: z.string().optional(),
})

// ── Campaign schemas ────────────────────────────────────────────────────────

export const SequenceStepSchema = z.object({
  step_number: z.number().int().min(1),
  delay_days: z.number().int().min(0),
  template_id: z.string().uuid(),
  ab_variant_ids: z.array(z.string().uuid()).optional(),
  send_window: z.object({
    start_hour: z.number().int().min(0).max(23),
    end_hour: z.number().int().min(0).max(23),
  }).optional(),
})

export const CampaignCreateSchema = z.object({
  name: z.string().min(1).max(200),
  description: z.string().optional(),
  sequence_steps: z.array(SequenceStepSchema).min(1).max(7),
  target_segment: z.string().optional(),
  target_filters: z.record(z.string(), z.unknown()).optional(),
})

// ── Template schemas ────────────────────────────────────────────────────────

export const TemplateCreateSchema = z.object({
  name: z.string().min(1).max(200),
  framework: z.enum(['PAS', 'BAB', 'case_study', 'direct_ask', 'breakup']).optional(),
  subject: z.string().min(1),
  body: z.string().min(1),
  variables: z.array(z.string()).optional(),
  category: z.string().optional(),
})

// ── Instantly webhook schema ────────────────────────────────────────────────

export const InstantlyWebhookSchema = z.object({
  event_type: z.string(),
  email_id: z.string().optional(),
  campaign_id: z.string().optional(),
  lead_email: z.string().email().optional(),
  timestamp: z.string().optional(),
  data: z.record(z.string(), z.unknown()).optional(),
})

// ── Import schema ───────────────────────────────────────────────────────────

export const ImportTriggerSchema = z.object({
  source: z.enum(['apollo', 'clay', 'csv', 'close', 'ghl']),
  filename: z.string().optional(),
  data: z.array(z.record(z.string(), z.unknown())).optional(),
})
