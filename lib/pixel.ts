/**
 * Meta Pixel event helpers — buyer-quality data architecture
 *
 * Design principles:
 * 1. Purchase events ONLY fire for verified buyers (cookie check or direct payment action)
 * 2. All events use event_id for server-side deduplication via Conversions API
 * 3. Top-of-funnel events (ViewContent, Quiz, Gate) fire normally — used for retargeting
 * 4. Lead fires exactly once at email capture — clean lead data
 * 5. Server-side Conversions API (in webhook) is the authoritative Purchase source
 */

type FbqFn = (...args: unknown[]) => void

function fbq(): FbqFn | null {
  if (typeof window === 'undefined') return null
  return (window as any).fbq || null
}

/** Generate a unique event ID for deduplication with Conversions API */
export function generateEventId(): string {
  return `fa_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`
}

// ── Standard Events ───────────────────────────────────────────────

export function pixelPageView() {
  fbq()?.('track', 'PageView')
}

export function pixelViewContent(params: { name: string; value?: number; currency?: string }) {
  fbq()?.('track', 'ViewContent', {
    content_name: params.name,
    value: params.value ?? 0,
    currency: params.currency ?? 'USD',
  })
}

export function pixelInitiateCheckout(value = 17) {
  const eventId = generateEventId()
  // Store for potential server-side dedup
  if (typeof window !== 'undefined') {
    sessionStorage.setItem('fa_checkout_event_id', eventId)
  }
  fbq()?.('track', 'InitiateCheckout', { value, currency: 'USD' }, { eventID: eventId })
}

/**
 * Purchase pixel — ONLY fires if buyer token exists in sessionStorage.
 * Real buyer validation happens server-side (Stripe webhook → Conversions API).
 * This client event is deduplicated against the server event via event_id.
 */
export function pixelPurchaseVerified(value: number) {
  if (typeof window === 'undefined') return

  // Gate: only fire if we have a purchase token indicator
  const purchaseEventId = sessionStorage.getItem('fa_purchase_event_id')
  if (!purchaseEventId) return // No verified purchase — don't fire

  fbq()?.('track', 'Purchase', {
    value,
    currency: 'USD',
    content_name: 'FA_Biological_Audit',
    content_ids: ['fa_audit_v1'],
    content_type: 'product',
  }, { eventID: purchaseEventId })
}

/**
 * Called from OTO accept — this is triggered by user action + confirmed server charge.
 * Safe to fire as it's gated on actual button press after server confirmation.
 */
export function pixelOTOPurchase(otoNum: number, price: number) {
  const eventId = generateEventId()
  fbq()?.('track', 'Purchase', {
    value: price,
    currency: 'USD',
    content_name: `FA_OTO${otoNum}`,
    num_items: 1,
  }, { eventID: eventId })
  // Store event ID so webhook can deduplicate
  if (typeof window !== 'undefined') {
    sessionStorage.setItem(`fa_oto${otoNum}_event_id`, eventId)
  }
}

/** Lead — fires at email capture (quiz Q10 submit). Clean lead signal. */
export function pixelLead(params: { source?: string; archetype?: string } = {}) {
  fbq()?.('track', 'Lead', {
    content_name: 'FA_Quiz_Email_Capture',
    ...params,
  })
}

// ── Custom Events (funnel-specific) ─────────────────────────────

export function pixelQuizStart() {
  fbq()?.('trackCustom', 'QuizStart', { funnel: 'FA_Audit_v1' })
}

export function pixelQuizQuestion(questionNum: number) {
  // Only track completion milestones to reduce noise
  if (questionNum === 3 || questionNum === 6 || questionNum === 9) {
    fbq()?.('trackCustom', 'QuizProgress', { question: questionNum, funnel: 'FA_Audit_v1' })
  }
}

export function pixelQuizComplete(archetype: string) {
  fbq()?.('trackCustom', 'QuizComplete', { archetype, funnel: 'FA_Audit_v1' })
}

export function pixelGateView(archetype: string) {
  fbq()?.('trackCustom', `GateView_${archetype}`, { archetype, funnel: 'FA_Audit_v1' })
  // ViewContent for ROAS optimization — prospect is considering purchase
  fbq()?.('track', 'ViewContent', {
    content_name: `Gate_${archetype}`,
    value: 17,
    currency: 'USD',
  })
}

export function pixelOTOView(otoNum: number, price: number) {
  // Only fires for confirmed buyers (OTO pages are behind purchase token guard)
  fbq()?.('trackCustom', `OTO${otoNum}View`, { oto: otoNum, value: price, currency: 'USD' })
}

export function pixelOTOAccept(otoNum: number, price: number) {
  fbq()?.('trackCustom', `OTO${otoNum}Accept`, { oto: otoNum, value: price, currency: 'USD' })
  pixelOTOPurchase(otoNum, price) // Buyer-gated Purchase event
}

export function pixelOTODecline(otoNum: number) {
  fbq()?.('trackCustom', `OTO${otoNum}Decline`, { oto: otoNum })
}

export function pixelCalendarView() {
  // Only fires on thank-you page — which is behind purchase token guard
  fbq()?.('trackCustom', 'CalendarView', { funnel: 'FA_Audit_v1' })
}

export function pixelCallBooked() {
  fbq()?.('trackCustom', 'CallBooked', { funnel: 'FA_Audit_v1' })
  fbq()?.('track', 'Schedule')
}
