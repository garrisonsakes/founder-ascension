// ── Lead ─────────────────────────────────────────────────────────────────────

export type LeadStatus = 'new' | 'enriched' | 'scored' | 'sequenced' | 'replied' | 'booked' | 'disqualified'
export type LeadSource = 'apollo' | 'clay' | 'csv' | 'close' | 'ghl' | 'manual'
export type RevenueTier = 'sub1M' | '1M_3M' | '3M_10M' | '10M_50M' | '50M_plus'

export interface OutboundLead {
  id: string
  email: string
  first_name: string | null
  last_name: string | null
  company: string | null
  title: string | null
  linkedin_url: string | null
  domain: string | null
  revenue_tier: RevenueTier | null
  industry: string | null
  employee_count: number | null
  icp_score: number
  engagement_score: number
  intent_score: number
  composite_score: number
  enrichment_data: Record<string, unknown>
  tech_stack: string[]
  recent_funding: Record<string, unknown> | null
  segment: string | null
  tags: string[]
  source: LeadSource
  import_id: string | null
  apollo_id: string | null
  clay_id: string | null
  close_lead_id: string | null
  ghl_contact_id: string | null
  status: LeadStatus
  created_at: string
  updated_at: string
}

// ── Campaign ────────────────────────────────────────────────────────────────

export type CampaignStatus = 'draft' | 'active' | 'paused' | 'completed' | 'archived'

export interface SequenceStep {
  step_number: number
  delay_days: number
  template_id: string
  ab_variant_ids?: string[]
  send_window?: { start_hour: number; end_hour: number }
}

export interface OutboundCampaign {
  id: string
  name: string
  description: string | null
  status: CampaignStatus
  sequence_steps: SequenceStep[]
  target_segment: string | null
  target_filters: Record<string, unknown>
  instantly_campaign_id: string | null
  total_enrolled: number
  total_sent: number
  total_opened: number
  total_replied: number
  total_booked: number
  total_bounced: number
  total_unsubscribed: number
  started_at: string | null
  created_at: string
  updated_at: string
}

// ── Sequence ────────────────────────────────────────────────────────────────

export type SequenceStatus = 'active' | 'completed' | 'replied' | 'booked' | 'bounced' | 'unsubscribed' | 'paused' | 'removed'

export interface OutboundSequence {
  id: string
  lead_id: string
  campaign_id: string
  current_step: number
  status: SequenceStatus
  next_send_at: string | null
  enrolled_at: string
  completed_at: string | null
  exit_reason: string | null
}

// ── Email ───────────────────────────────────────────────────────────────────

export type EmailStatus = 'pending' | 'sent' | 'opened' | 'clicked' | 'replied' | 'bounced' | 'unsubscribed' | 'failed'

export interface OutboundEmail {
  id: string
  sequence_id: string | null
  campaign_id: string
  lead_id: string
  template_id: string | null
  ab_test_id: string | null
  ab_variant: string | null
  step_number: number
  subject: string
  body: string
  instantly_email_id: string | null
  sent_at: string | null
  opened_at: string | null
  clicked_at: string | null
  replied_at: string | null
  bounced_at: string | null
  status: EmailStatus
  created_at: string
}

// ── Template ────────────────────────────────────────────────────────────────

export type EmailFramework = 'PAS' | 'BAB' | 'case_study' | 'direct_ask' | 'breakup'

export interface OutboundTemplate {
  id: string
  name: string
  framework: EmailFramework | null
  subject: string
  body: string
  variables: string[]
  category: string | null
  is_active: boolean
  created_at: string
  updated_at: string
}

// ── Analytics ───────────────────────────────────────────────────────────────

export interface DashboardKPIs {
  emailsSentToday: number
  emailsSentWeek: number
  emailsSentMonth: number
  replyRate: number
  positiveReplyRate: number
  callsBookedWeek: number
  callsBookedMonth: number
  bounceRate: number
  activeSequences: number
  pipelineLeads: number
}

// ── Import ──────────────────────────────────────────────────────────────────

export interface OutboundImport {
  id: string
  source: LeadSource
  status: 'pending' | 'processing' | 'completed' | 'failed'
  filename: string | null
  total_rows: number
  imported_count: number
  duplicate_count: number
  suppressed_count: number
  error_count: number
  created_at: string
}
