/**
 * Unified attribution tracking
 *
 * Captures UTM params at entry and persists them through the entire funnel.
 * Every funnel step logs to sessionStorage with a timestamp for debugging.
 * Attribution payload is attached to every GHL / Stripe metadata call.
 */

const ATTRIBUTION_KEY = 'fa_attribution'
const FUNNEL_LOG_KEY = 'fa_funnel_log'

export interface AttributionData {
  utm_source?: string
  utm_medium?: string
  utm_campaign?: string
  utm_content?: string
  utm_term?: string
  fbclid?: string
  gclid?: string
  ref?: string
  landingPage?: string
  capturedAt?: number
}

export interface FunnelStep {
  step: string
  archetype?: string
  timestamp: number
  extra?: Record<string, unknown>
}

// ── UTM / attribution capture ─────────────────────────────────────
export function captureAttribution(): AttributionData {
  if (typeof window === 'undefined') return {}

  // Only capture on fresh sessions or when new params arrive
  const params = new URLSearchParams(window.location.search)
  const hasUtm = ['utm_source', 'utm_medium', 'utm_campaign', 'fbclid', 'gclid'].some(p => params.has(p))

  if (!hasUtm) {
    const existing = loadAttribution()
    if (existing?.capturedAt) return existing
  }

  const data: AttributionData = {
    utm_source:   params.get('utm_source')   || undefined,
    utm_medium:   params.get('utm_medium')   || undefined,
    utm_campaign: params.get('utm_campaign') || undefined,
    utm_content:  params.get('utm_content')  || undefined,
    utm_term:     params.get('utm_term')     || undefined,
    fbclid:       params.get('fbclid')       || undefined,
    gclid:        params.get('gclid')        || undefined,
    ref:          params.get('ref')          || undefined,
    landingPage:  window.location.pathname,
    capturedAt:   Date.now(),
  }

  // Remove undefined keys
  const clean = Object.fromEntries(
    Object.entries(data).filter(([, v]) => v !== undefined)
  ) as AttributionData

  sessionStorage.setItem(ATTRIBUTION_KEY, JSON.stringify(clean))
  return clean
}

export function loadAttribution(): AttributionData {
  if (typeof window === 'undefined') return {}
  try {
    const raw = sessionStorage.getItem(ATTRIBUTION_KEY)
    return raw ? JSON.parse(raw) : {}
  } catch {
    return {}
  }
}

// ── Funnel step logging ───────────────────────────────────────────
export function logStep(step: string, extra?: Record<string, unknown>) {
  if (typeof window === 'undefined') return

  const entry: FunnelStep = {
    step,
    timestamp: Date.now(),
    extra,
  }

  try {
    const existing: FunnelStep[] = JSON.parse(sessionStorage.getItem(FUNNEL_LOG_KEY) || '[]')
    existing.push(entry)
    // Keep last 50 steps to prevent storage bloat
    const trimmed = existing.slice(-50)
    sessionStorage.setItem(FUNNEL_LOG_KEY, JSON.stringify(trimmed))
  } catch {
    // Silent — never interrupt the funnel
  }
}

export function loadFunnelLog(): FunnelStep[] {
  if (typeof window === 'undefined') return []
  try {
    return JSON.parse(sessionStorage.getItem(FUNNEL_LOG_KEY) || '[]')
  } catch {
    return []
  }
}

// ── Attribution payload for API calls ────────────────────────────
export function getAttributionPayload(): Record<string, string> {
  const attr = loadAttribution()
  const payload: Record<string, string> = {}
  if (attr.utm_source)   payload.utm_source   = attr.utm_source
  if (attr.utm_medium)   payload.utm_medium   = attr.utm_medium
  if (attr.utm_campaign) payload.utm_campaign = attr.utm_campaign
  if (attr.utm_content)  payload.utm_content  = attr.utm_content
  if (attr.fbclid)       payload.fbclid       = attr.fbclid
  if (attr.gclid)        payload.gclid        = attr.gclid
  if (attr.landingPage)  payload.landingPage  = attr.landingPage
  return payload
}
