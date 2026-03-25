// ── SOCIAL PROOF ────────────────────────────────────
// Centralized so every page updates in one place.
// Update this as real data accumulates.
export const SOCIAL_PROOF = {
  founderCount: '2,847',
  founderCountRaw: 2847,
  label: 'founders audited',
  bumpAdoptionRate: '82%',
} as const

// ── PRICES ──────────────────────────────────────────
export const PRICES = {
  AUDIT:    { amount: 1700,  label: '$17',  name: 'Founder Biological Audit' },
  BUMP:     { amount: 4700,  label: '$47',  name: 'The Founder Performance Stack Guide' },
  OTO1:     { amount: 9700,  label: '$97',  name: 'The Bloodwork Decoder' },
  OTO2:     { amount: 19700, label: '$197', name: 'The Biological OS' },
  OTO3:     { amount: 29700, label: '$297', name: 'The Protocol Vault' },
  DOWNSELL: { amount: 6700,  label: '$67',  name: 'The Hormone Foundation' },
} as const

// ── FUNNEL ROUTES ─────────────────────────────────
export const ROUTES = {
  LANDER:           '/',
  QUIZ:             '/quiz',
  PROCESSING:       '/processing',
  GATE:             (slug: string) => `/gate/${slug}`,
  CHECKOUT:         '/checkout',
  OTO1:             '/oto/1',
  OTO2:             '/oto/2',
  OTO3:             '/oto/3',
  DOWNSELL:         '/downsell',
  THANK_YOU:        '/thank-you',
  BOOKING_CONFIRMED:'/booking-confirmed',
} as const

// ── OFFER COPY ────────────────────────────────────
export const OFFER_COPY = {
  BUMP: {
    checkboxLabel: 'YES — Add The Performance Stack Guide · $47',
    socialProof: '82% of founders who unlock their audit add this.',
    description:
      "Your audit tells you what's broken. This tells you exactly what to fix — the specific protocol stack mapped to your archetype, ordered by biological ROI. Most founders add it because going from diagnosis to action plan for $47 is a no-brainer.",
    cta: 'Yes — add to my order ($47)',
  },

  OTO1: {
    tag: 'One-Time Offer · $97',
    name: 'The Bloodwork Decoder:\nRead Your Labs Like a Clinician',
    sub: '27 markers. Founder-optimal ranges. The hidden panels your doctor skips. Pattern recognition for what marker clusters actually mean.',
    pageHeadline: 'Your Audit Shows the Pattern. But Your Next Blood Panel Will Miss It — Unless You Know What to Ask For.',
    declineCta: 'No thanks, I\'ll interpret my labs on my own',
  },

  OTO2: {
    tag: 'One-Time Offer · $197',
    name: 'The Biological OS:\nThe Complete Founder Optimization System',
    sub: 'Hormones. Peptides. Metabolics. Sleep architecture. Cognitive performance. The full operating system with the 90-day implementation map.',
    pageHeadline: "You Already Know More Than 95% of Founders About Your Biology. Here's Why That's Not Enough.",
    declineCta: 'No thanks, I\'ll build my own protocol',
  },

  OTO3: {
    tag: 'Last Chance · One-Time · $297',
    name: 'The Protocol Vault:\nGarrison\'s Complete Implementation Library',
    sub: 'The exact 12-month optimization roadmap. Every compound, every protocol, every implementation sequence. the material that drives $30K client outcomes. One time, this page only.',
    pageHeadline: 'The Difference Between Founders Who Know What to Do and Founders Who Actually Do It Is a 12-Month Map.',
    declineCta: 'No thanks, I\'ll figure out the implementation myself',
  },

  DOWNSELL: {
    tag: 'Last Offer · $67',
    name: 'The Hormone Foundation:\nTestosterone, Cortisol & The Male Performance Stack',
    sub: 'The hormone layer only. The highest single-system ROI available to a founder. If you fix nothing else. fix this.',
    pageHeadline: 'Smart. You Don\'t Need the Full System Yet. But There\'s One Layer You Shouldn\'t Leave Without.',
    declineCta: 'No thanks, I\'ll manage my hormones on my own',
  },
}

// ── FUNNEL META ───────────────────────────────────
export const FUNNEL_META = {
  siteName: 'Founder Ascension',
  founder: 'Garrison Sakes',
  domain: process.env.NEXT_PUBLIC_DOMAIN || 'founderascension.com',
  tagline: 'Your biology is your business\'s most important operating system.',
  qualifier: 'Built for founders doing $1M+ who suspect their biology is the bottleneck they haven\'t addressed.',
}

// ── GHL TAGS ──────────────────────────────────────
export const GHL_TAGS = {
  archetypes: {
    DD:  'FA_Archetype_DepletedDriver',
    FO:  'FA_Archetype_FoggyOperator',
    HHP: 'FA_Archetype_HollowHighPerformer',
    TA:  'FA_Archetype_ToxicAccumulator',
    RO:  'FA_Archetype_RecoveringOptimizer',
  },
  purchased:    'FA_AuditPurchased',
  bumpYes:      'FA_OrderBump_Yes',
  bumpNo:       'FA_OrderBump_No',
  oto1Yes:      'FA_OTO1_Yes',
  oto2Yes:      'FA_OTO2_Yes',
  oto3Yes:      'FA_OTO3_Yes',
  downsellYes:  'FA_Downsell_Yes',
  callBooked:   'FA_CallBooked',
  revenue: {
    sub1M:   'FA_Revenue_Sub1M',
    m1_3:    'FA_Revenue_1M_3M',
    m3_10:   'FA_Revenue_3M_10M',
    m10_50:  'FA_Revenue_10M_50M',
    m50plus: 'FA_Revenue_50MPlus',
  },
} as const
