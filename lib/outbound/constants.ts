// ── ICP Scoring Weights ─────────────────────────────────────────────────────

export const ICP_WEIGHTS = {
  revenue_tier: {
    'sub1M': 10,
    '1M_3M': 40,
    '3M_10M': 70,
    '10M_50M': 90,
    '50M_plus': 100,
  },
  role_match: {
    founder: 100,
    ceo: 100,
    coo: 80,
    president: 80,
    owner: 90,
    partner: 70,
    director: 50,
    vp: 60,
    default: 20,
  },
  industry_match: {
    technology: 80,
    saas: 90,
    ecommerce: 85,
    consulting: 75,
    finance: 80,
    healthcare: 70,
    real_estate: 65,
    marketing: 70,
    default: 40,
  },
} as const

// ── Sequence Timing ─────────────────────────────────────────────────────────

export const DEFAULT_SEQUENCE_DELAYS = [0, 2, 4, 7, 14, 21] // days between steps
export const DEFAULT_SEND_WINDOW = { start_hour: 9, end_hour: 17 } // business hours
export const MAX_SEQUENCE_STEPS = 7
export const SEQUENCE_BATCH_SIZE = 50 // sequences processed per cron run

// ── Suppression ─────────────────────────────────────────────────────────────

export const COMPETITOR_DOMAINS = [
  'competitors.com', // replace with actual competitor domains
]

export const SUPPRESSION_REASONS = ['unsubscribe', 'bounce', 'complaint', 'manual', 'competitor'] as const

// ── Revenue Tiers (for display) ─────────────────────────────────────────────

export const REVENUE_TIER_LABELS: Record<string, string> = {
  'sub1M': 'Under $1M',
  '1M_3M': '$1M - $3M',
  '3M_10M': '$3M - $10M',
  '10M_50M': '$10M - $50M',
  '50M_plus': '$50M+',
}

// ── Email Frameworks ────────────────────────────────────────────────────────

export const EMAIL_FRAMEWORKS = [
  { id: 'PAS', name: 'Pain-Agitate-Solve', description: 'Identify pain, amplify it, present solution' },
  { id: 'BAB', name: 'Before-After-Bridge', description: 'Current state → desired state → how to get there' },
  { id: 'case_study', name: 'Case Study', description: 'Social proof with specific results' },
  { id: 'direct_ask', name: 'Direct Ask', description: 'Straight to the point, clear CTA' },
  { id: 'breakup', name: 'Breakup', description: 'Final email — create urgency to respond' },
] as const

// ── Template Variables ──────────────────────────────────────────────────────

export const TEMPLATE_VARIABLES = [
  '{{firstName}}',
  '{{lastName}}',
  '{{company}}',
  '{{title}}',
  '{{industry}}',
  '{{revenue_tier}}',
  '{{pain_point}}',
  '{{archetype_match}}',
  '{{dynamic_first_line}}',
  '{{calendar_link}}',
] as const
