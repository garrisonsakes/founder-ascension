// Affordability scoring: identifies businesses that can pay $3k–$20k for a website.
// Score 0-100. Minimum qualifying score: 45.

export interface AffordabilityResult {
  score: number
  tier: 'tier1' | 'tier2' | 'tier3' | null // null = disqualified
  dealValueLow: number  // USD
  dealValueHigh: number // USD
  voiceAgentUpsell: boolean
  reasons: string[]
}

// Category scores — higher = more revenue potential
const CATEGORY_SCORES: Record<string, number> = {
  // Tier 1 — $10k–$20k
  dentist: 40, dental: 40, orthodontist: 40, oral_surgeon: 40,
  periodontist: 40, endodontist: 40, prosthodontist: 40,
  plastic_surgeon: 40, dermatologist: 40, ophthalmologist: 40,
  doctor: 38, physician: 38, medical: 38, hospital: 38,
  urgent_care: 36, pediatrician: 36, psychiatrist: 36,
  lawyer: 38, attorney: 38, law_firm: 38, legal: 38,
  financial_advisor: 36, wealth_management: 36, investment: 36,
  accounting: 34, cpa: 34, bookkeeping: 30,
  real_estate_agent: 34, real_estate_broker: 34, mortgage: 32,
  // Tier 2 — $5k–$10k
  hvac: 32, heating: 32, air_conditioning: 32, cooling: 32,
  plumber: 32, plumbing: 32,
  electrician: 30, electrical: 30,
  roofer: 30, roofing: 30,
  general_contractor: 30, contractor: 28, construction: 28,
  auto_dealer: 30, car_dealer: 30, car_dealership: 30,
  veterinarian: 28, veterinary: 28, animal_hospital: 28,
  physical_therapy: 27, chiropractor: 27, chiropractic: 27,
  optometrist: 26, vision: 26,
  insurance: 25, insurance_agent: 25,
  flooring: 24, tile: 24,
  window_replacement: 24, siding: 24,
  pest_control: 22,
  // Tier 3 — $3k–$5k
  restaurant: 20, bar: 16, cafe: 16, bakery: 16,
  auto_repair: 22, mechanic: 22, auto_body: 22,
  salon: 20, hair_salon: 20, beauty_salon: 20, barbershop: 18,
  spa: 20, nail_salon: 16, massage: 18,
  landscaping: 18, lawn_care: 16, tree_service: 18,
  cleaning_service: 16, maid_service: 16, janitorial: 14,
  gym: 18, fitness: 18, personal_trainer: 16,
  photographer: 18, photography: 18,
  catering: 18, event_planner: 18,
  funeral_home: 24, mortuary: 24,
  storage: 18, self_storage: 18,
  hotel: 22, motel: 20, bed_and_breakfast: 18,
  pharmacy: 22, optician: 22,
}

// Categories where AI voice agent upsell makes sense (miss calls = lose money)
const VOICE_AGENT_UPSELL_CATEGORIES = new Set([
  'dentist', 'dental', 'orthodontist', 'doctor', 'physician', 'medical',
  'urgent_care', 'pediatrician', 'psychiatrist', 'lawyer', 'attorney',
  'law_firm', 'plumber', 'plumbing', 'hvac', 'heating', 'air_conditioning',
  'electrician', 'roofer', 'roofing', 'general_contractor', 'contractor',
  'veterinarian', 'veterinary', 'animal_hospital', 'locksmith',
  'auto_repair', 'mechanic', 'physical_therapy', 'chiropractor',
  'pest_control', 'landscaping', 'funeral_home',
])

function getCategoryScore(categories: string[]): { score: number; normalized: string[] } {
  const normalized = categories.map(c =>
    c.toLowerCase().replace(/\s+/g, '_').replace(/[^a-z0-9_]/g, '')
  )
  let maxScore = 0
  for (const cat of normalized) {
    const score = CATEGORY_SCORES[cat] ?? 0
    if (score > maxScore) maxScore = score
    // Also check partial matches
    for (const [key, val] of Object.entries(CATEGORY_SCORES)) {
      if (cat.includes(key) || key.includes(cat)) {
        if (val > maxScore) maxScore = val
      }
    }
  }
  return { score: maxScore, normalized }
}

function getReviewScore(count: number): number {
  if (count >= 200) return 30
  if (count >= 100) return 27
  if (count >= 50)  return 23
  if (count >= 25)  return 18
  if (count >= 10)  return 13
  if (count >= 5)   return 7
  return 0
}

function getRatingScore(rating: number | null): number {
  if (!rating) return 4 // unknown — give modest benefit of doubt
  if (rating >= 4.5) return 15
  if (rating >= 4.0) return 12
  if (rating >= 3.5) return 8
  if (rating >= 3.0) return 4
  return 0
}

function getPriceLevelScore(level: number | null): number {
  if (!level) return 5 // unknown
  if (level >= 4) return 15
  if (level >= 3) return 12
  if (level >= 2) return 8
  return 3
}

export function scoreAffordability(input: {
  categories: string[]
  reviewCount: number
  rating: number | null
  priceLevel: number | null
}): AffordabilityResult {
  const { score: catScore, normalized } = getCategoryScore(input.categories)
  const reviewScore = getReviewScore(input.reviewCount)
  const ratingScore = getRatingScore(input.rating)
  const priceScore = getPriceLevelScore(input.priceLevel)

  const total = catScore + reviewScore + ratingScore + priceScore

  const reasons: string[] = []
  reasons.push(`Category: ${catScore}/40`)
  reasons.push(`Reviews (${input.reviewCount}): ${reviewScore}/30`)
  reasons.push(`Rating (${input.rating ?? 'N/A'}): ${ratingScore}/15`)
  reasons.push(`Price level (${input.priceLevel ?? 'N/A'}): ${priceScore}/15`)

  if (total < 45) {
    return { score: total, tier: null, dealValueLow: 0, dealValueHigh: 0, voiceAgentUpsell: false, reasons }
  }

  let tier: 'tier1' | 'tier2' | 'tier3'
  let dealValueLow: number
  let dealValueHigh: number

  if (catScore >= 34 && total >= 70) {
    tier = 'tier1'
    dealValueLow = 10000
    dealValueHigh = 20000
  } else if (catScore >= 24 || total >= 60) {
    tier = 'tier2'
    dealValueLow = 5000
    dealValueHigh = 10000
  } else {
    tier = 'tier3'
    dealValueLow = 3000
    dealValueHigh = 5000
  }

  const voiceAgentUpsell = normalized.some(cat =>
    VOICE_AGENT_UPSELL_CATEGORIES.has(cat) ||
    [...VOICE_AGENT_UPSELL_CATEGORIES].some(key => cat.includes(key) || key.includes(cat))
  )

  return { score: total, tier, dealValueLow, dealValueHigh, voiceAgentUpsell, reasons }
}
