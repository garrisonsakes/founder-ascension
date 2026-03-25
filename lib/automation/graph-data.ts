import type { AutomationNode, AutomationEdge } from './types'

// ── Nodes ────────────────────────────────────────────────────────────────────

export const nodes: AutomationNode[] = [
  // Triggers (WEBHOOK)
  { id: 'inbound-lead-webhook', label: 'Inbound Lead Webhook', type: 'WEBHOOK', group: 'triggers' },
  { id: 'lead-created', label: 'Lead Created', type: 'WEBHOOK', group: 'triggers' },
  { id: 'close-webhook', label: 'Close.com Webhook', type: 'WEBHOOK', group: 'triggers' },
  { id: 'lead-uploaded', label: 'Lead Uploaded', type: 'WEBHOOK', group: 'triggers' },
  { id: 'call-booked', label: 'Call Booked', type: 'WEBHOOK', group: 'triggers' },

  // Filters (PROCESS) — gap analysis additions
  { id: 'dedup-filter', label: 'Dedup Filter', type: 'PROCESS', group: 'filters', description: 'Idempotency check — reject duplicate events' },
  { id: 'data-validator', label: 'Data Validator', type: 'PROCESS', group: 'filters', description: 'Zod schema validation at boundary' },
  { id: 'rate-limiter', label: 'Rate Limiter', type: 'PROCESS', group: 'filters', description: 'Per-source rate limiting' },
  { id: 'enrichment', label: 'Data Enrichment', type: 'PROCESS', group: 'filters', description: 'Resolve client by email, attach metadata' },

  // Routers (PROCESS)
  { id: 'lead-processor', label: 'Lead Processor', type: 'PROCESS', group: 'routers' },
  { id: 'close-event-router', label: 'Close Event Router', type: 'PROCESS', group: 'routers' },

  // Handlers (PROCESS)
  { id: 'note-handler', label: 'Note Handler', type: 'PROCESS', group: 'handlers' },
  { id: 'call-handler', label: 'Call Handler', type: 'PROCESS', group: 'handlers' },
  { id: 'lead-handler', label: 'Lead Handler', type: 'PROCESS', group: 'handlers' },
  { id: 'full-close-sync', label: 'Full Close Sync', type: 'PROCESS', group: 'handlers' },
  { id: 'custom-activity-handler', label: 'Custom Activity Handler', type: 'PROCESS', group: 'handlers' },
  { id: 'opportunity-auth', label: 'Opportunity Auth', type: 'PROCESS', group: 'handlers' },

  // Data Stores (DATA)
  { id: 'activity-db', label: 'Activity Database', type: 'DATA', group: 'data' },
  { id: 'lead-db', label: 'Lead Database', type: 'DATA', group: 'data' },

  // Actions (ACTION)
  { id: 'create-action', label: 'Create', type: 'ACTION', group: 'actions' },
  { id: 'alert-notifier', label: 'Failure Alert', type: 'ACTION', group: 'actions', description: 'Email/Slack alerts on failures' },
  { id: 'event-replay', label: 'Event Replay', type: 'ACTION', group: 'actions', description: 'Re-process failed events' },

  // Error handling (ERROR)
  { id: 'error-router', label: 'Error Router / DLQ', type: 'ERROR', group: 'error', description: 'Dead letter queue with configurable retry policies' },
  { id: 'retry-scheduler', label: 'Retry Scheduler', type: 'ERROR', group: 'error', description: 'Cron-based retry with circuit breaker awareness' },

  // Monitoring (MONITOR)
  { id: 'event-logger', label: 'Event Logger', type: 'MONITOR', group: 'monitor', description: 'Step-by-step pipeline audit trail' },
  { id: 'health-monitor', label: 'Health Monitor', type: 'MONITOR', group: 'monitor', description: 'Supabase connectivity, failure rates, queue depth' },
  { id: 'analytics-aggregator', label: 'Analytics Aggregator', type: 'MONITOR', group: 'monitor', description: 'Hourly/daily metrics rollup' },
  { id: 'data-archiver', label: 'Data Archiver', type: 'MONITOR', group: 'monitor', description: 'Lifecycle management — archive old events' },
]

// ── Edges ────────────────────────────────────────────────────────────────────

export const edges: AutomationEdge[] = [
  // Inbound lead pipeline: webhook → dedup → validate → enrich → processor
  { id: 'e-ilw-dedup', source: 'inbound-lead-webhook', target: 'dedup-filter' },
  { id: 'e-dedup-val', source: 'dedup-filter', target: 'data-validator' },
  { id: 'e-val-enrich', source: 'data-validator', target: 'enrichment' },
  { id: 'e-enrich-lp', source: 'enrichment', target: 'lead-processor' },

  // Other lead sources → processor (skip some filters for internal events)
  { id: 'e-lc-lp', source: 'lead-created', target: 'lead-processor' },
  { id: 'e-lu-lp', source: 'lead-uploaded', target: 'lead-processor' },

  // Close.com pipeline: webhook → rate limiter → router
  { id: 'e-cw-rl', source: 'close-webhook', target: 'rate-limiter' },
  { id: 'e-rl-cer', source: 'rate-limiter', target: 'close-event-router' },

  // Lead Processor → handlers
  { id: 'e-lp-nh', source: 'lead-processor', target: 'note-handler' },
  { id: 'e-lp-ch', source: 'lead-processor', target: 'call-handler' },
  { id: 'e-lp-lh', source: 'lead-processor', target: 'lead-handler' },
  { id: 'e-lp-oa', source: 'lead-processor', target: 'opportunity-auth' },

  // Close Event Router → handlers
  { id: 'e-cer-nh', source: 'close-event-router', target: 'note-handler' },
  { id: 'e-cer-ch', source: 'close-event-router', target: 'call-handler' },
  { id: 'e-cer-lh', source: 'close-event-router', target: 'lead-handler' },
  { id: 'e-cer-fcs', source: 'close-event-router', target: 'full-close-sync' },
  { id: 'e-cer-cah', source: 'close-event-router', target: 'custom-activity-handler' },

  // Handlers → Data Stores
  { id: 'e-nh-adb', source: 'note-handler', target: 'activity-db' },
  { id: 'e-ch-adb', source: 'call-handler', target: 'activity-db' },
  { id: 'e-lh-ldb', source: 'lead-handler', target: 'lead-db' },
  { id: 'e-fcs-adb', source: 'full-close-sync', target: 'activity-db' },
  { id: 'e-fcs-ldb', source: 'full-close-sync', target: 'lead-db' },
  { id: 'e-cah-adb', source: 'custom-activity-handler', target: 'activity-db' },
  { id: 'e-oa-ldb', source: 'opportunity-auth', target: 'lead-db' },

  // Call Booked → Create action
  { id: 'e-cb-ca', source: 'call-booked', target: 'create-action' },

  // Error paths (dashed red)
  { id: 'e-lp-err', source: 'lead-processor', target: 'error-router', style: 'error' },
  { id: 'e-cer-err', source: 'close-event-router', target: 'error-router', style: 'error' },
  { id: 'e-err-retry', source: 'error-router', target: 'retry-scheduler', style: 'error' },
  { id: 'e-err-alert', source: 'error-router', target: 'alert-notifier', style: 'error' },
  { id: 'e-retry-replay', source: 'retry-scheduler', target: 'event-replay', style: 'error' },

  // Monitor edges (dashed subtle)
  { id: 'e-hm-lp', source: 'health-monitor', target: 'lead-processor', style: 'dashed' },
  { id: 'e-hm-cer', source: 'health-monitor', target: 'close-event-router', style: 'dashed' },
  { id: 'e-aa-adb', source: 'analytics-aggregator', target: 'activity-db', style: 'dashed' },
  { id: 'e-aa-ldb', source: 'analytics-aggregator', target: 'lead-db', style: 'dashed' },
  { id: 'e-da-adb', source: 'data-archiver', target: 'activity-db', style: 'dashed' },
  { id: 'e-da-ldb', source: 'data-archiver', target: 'lead-db', style: 'dashed' },
]
