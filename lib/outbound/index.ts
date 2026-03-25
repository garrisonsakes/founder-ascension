// ── Barrel exports for lib/outbound/ ─────────────────────────────────────────

// Types
export type {
  OutboundLead, OutboundCampaign, OutboundSequence, OutboundEmail,
  OutboundTemplate, OutboundImport, DashboardKPIs,
  LeadStatus, LeadSource, RevenueTier, CampaignStatus, SequenceStatus,
  EmailStatus, EmailFramework, SequenceStep,
} from './types'

// Constants
export {
  ICP_WEIGHTS, DEFAULT_SEQUENCE_DELAYS, DEFAULT_SEND_WINDOW,
  MAX_SEQUENCE_STEPS, SEQUENCE_BATCH_SIZE, COMPETITOR_DOMAINS,
  SUPPRESSION_REASONS, REVENUE_TIER_LABELS, EMAIL_FRAMEWORKS,
  TEMPLATE_VARIABLES,
} from './constants'

// Schemas
export {
  LeadCreateSchema, LeadCSVRowSchema, SequenceStepSchema,
  CampaignCreateSchema, TemplateCreateSchema, InstantlyWebhookSchema,
  ImportTriggerSchema,
} from './schemas'

// Core modules
export { scoreLead, scoreAndUpdate } from './lead-scorer'
export { enrichLead, enrichWithApollo, enrichWithClay } from './lead-enrichment'
export { enrollLead, processNextStep, handleReply, handleBounce, handleUnsubscribe, handleBooking, calculateNextSendTime } from './sequence-engine'
export { renderTemplate, extractVariables, previewTemplate } from './template-renderer'
export { isSuppressed, addSuppression, removeSuppression, checkBatch } from './suppression'
export { checkDuplicate, dedupBatch, mergeEnrichment } from './dedup'
export { getDashboardKPIs, getTimeSeries, getFunnelData } from './analytics'

// Instantly
export {
  createCampaign, getCampaignSummary, pauseCampaign, resumeCampaign,
  addLeadsToCampaign, listAccounts, getAccountWarmup,
} from './instantly-client'

// AI
export { generateFirstLine, generateSubjectVariants, identifyPainPoints } from './ai-personalization'

// Indoctrination
export { PRE_CALL_SEQUENCE, POST_CALL_SEQUENCE, PRE_CALL_TEMPLATES, POST_CALL_TEMPLATES } from './indoctrination'
export { startPreCallSequence, startPostCallSequence, processIndoctrinationStep } from './indoctrination-engine'
