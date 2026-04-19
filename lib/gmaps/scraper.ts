// Google Maps scraper — supports SerpAPI (primary) and Outscraper (fallback).
// Finds businesses with NO website listed, scores affordability, and persists to DB.

import { supabaseAdmin } from '@/lib/supabase'
import { scoreAffordability } from './affordability'

export interface ScrapeTarget {
  query: string   // e.g. "dentist"
  city: string
  state: string
  maxResults?: number // default 60
}

export interface RawPlace {
  place_id: string
  name: string
  categories: string[]
  address: string
  city?: string
  state?: string
  zip?: string
  lat?: number
  lng?: number
  phone?: string
  rating?: number
  review_count?: number
  price_level?: number
  website?: string | null
  google_maps_url?: string
  photo_url?: string
}

// ── SerpAPI ──────────────────────────────────────────────────────────────────

async function scrapeViaSerpAPI(target: ScrapeTarget): Promise<RawPlace[]> {
  const apiKey = process.env.SERPAPI_KEY
  if (!apiKey) throw new Error('SERPAPI_KEY not set')

  const params = new URLSearchParams({
    engine: 'google_maps',
    q: `${target.query} in ${target.city}, ${target.state}`,
    type: 'search',
    api_key: apiKey,
    num: String(Math.min(target.maxResults ?? 60, 120)),
  })

  const res = await fetch(`https://serpapi.com/search?${params}`)
  if (!res.ok) throw new Error(`SerpAPI error ${res.status}`)

  const data = await res.json()
  const results = data.local_results ?? []

  return results.map((r: Record<string, unknown>) => ({
    place_id: String(r.place_id ?? r.data_id ?? ''),
    name: String(r.title ?? ''),
    categories: Array.isArray(r.types) ? r.types : r.type ? [String(r.type)] : [],
    address: String(r.address ?? ''),
    phone: r.phone ? String(r.phone) : undefined,
    rating: r.rating ? Number(r.rating) : undefined,
    review_count: r.reviews ? Number(r.reviews) : 0,
    price_level: r.price ? String(r.price).length : undefined,
    website: r.website ? String(r.website) : null,
    google_maps_url: r.link ? String(r.link) : undefined,
    photo_url: (r.thumbnail as string) ?? undefined,
    lat: (r.gps_coordinates as Record<string, number>)?.latitude,
    lng: (r.gps_coordinates as Record<string, number>)?.longitude,
  }))
}

// ── Outscraper ────────────────────────────────────────────────────────────────

async function scrapeViaOutscraper(target: ScrapeTarget): Promise<RawPlace[]> {
  const apiKey = process.env.OUTSCRAPER_API_KEY
  if (!apiKey) throw new Error('OUTSCRAPER_API_KEY not set')

  const params = new URLSearchParams({
    query: `${target.query}, ${target.city}, ${target.state}`,
    language: 'en',
    limit: String(Math.min(target.maxResults ?? 60, 500)),
    fields: 'place_id,name,categories,full_address,city,state,postal_code,latitude,longitude,phone,rating,reviews,price_level,site,map_url,photo',
  })

  const res = await fetch(`https://api.app.outscraper.com/maps/search-v3?${params}`, {
    headers: { 'X-API-KEY': apiKey },
  })
  if (!res.ok) throw new Error(`Outscraper error ${res.status}`)

  const data = await res.json()
  const results: Record<string, unknown>[] = (data.data ?? []).flat()

  return results.map((r) => ({
    place_id: String(r.place_id ?? ''),
    name: String(r.name ?? ''),
    categories: r.categories ? (r.categories as string).split(',').map((s: string) => s.trim()) : [],
    address: String(r.full_address ?? ''),
    city: r.city ? String(r.city) : undefined,
    state: r.state ? String(r.state) : undefined,
    zip: r.postal_code ? String(r.postal_code) : undefined,
    lat: r.latitude ? Number(r.latitude) : undefined,
    lng: r.longitude ? Number(r.longitude) : undefined,
    phone: r.phone ? String(r.phone) : undefined,
    rating: r.rating ? Number(r.rating) : undefined,
    review_count: r.reviews ? Number(r.reviews) : 0,
    price_level: r.price_level ? Number(r.price_level) : undefined,
    website: r.site ? String(r.site) : null,
    google_maps_url: r.map_url ? String(r.map_url) : undefined,
    photo_url: r.photo ? String(r.photo) : undefined,
  }))
}

// ── Main scraper ──────────────────────────────────────────────────────────────

export async function scrapeAndQualify(target: ScrapeTarget, jobId: string): Promise<{
  qualified: number
  disqualified: number
  skipped: number
}> {
  let rawPlaces: RawPlace[] = []

  // Try SerpAPI first, fall back to Outscraper
  if (process.env.SERPAPI_KEY) {
    rawPlaces = await scrapeViaSerpAPI(target)
  } else if (process.env.OUTSCRAPER_API_KEY) {
    rawPlaces = await scrapeViaOutscraper(target)
  } else {
    throw new Error('No scraping API key set. Add SERPAPI_KEY or OUTSCRAPER_API_KEY.')
  }

  // Filter: only businesses WITHOUT a website
  const noWebsite = rawPlaces.filter(p =>
    !p.website || p.website.trim() === '' || p.website === 'null'
  )

  let qualified = 0
  let disqualified = 0
  let skipped = 0

  for (const place of noWebsite) {
    if (!place.place_id || !place.name) { skipped++; continue }

    const aff = scoreAffordability({
      categories: place.categories,
      reviewCount: place.review_count ?? 0,
      rating: place.rating ?? null,
      priceLevel: place.price_level ?? null,
    })

    if (!aff.tier) {
      disqualified++
      continue
    }

    // Parse city/state from address if not provided
    const city = place.city ?? target.city
    const state = place.state ?? target.state

    // Upsert (idempotent by place_id)
    const { error } = await supabaseAdmin
      .from('gmaps_prospects')
      .upsert({
        place_id: place.place_id,
        name: place.name,
        category: place.categories[0] ?? null,
        categories: place.categories,
        address: place.address,
        city,
        state,
        zip: place.zip,
        lat: place.lat,
        lng: place.lng,
        phone: place.phone,
        rating: place.rating,
        review_count: place.review_count ?? 0,
        price_level: place.price_level,
        has_website: false,
        google_maps_url: place.google_maps_url,
        photo_url: place.photo_url,
        affordability_score: aff.score,
        affordability_tier: aff.tier,
        estimated_deal_value_low: aff.dealValueLow,
        estimated_deal_value_high: aff.dealValueHigh,
        voice_agent_upsell: aff.voiceAgentUpsell,
        status: 'scraped',
        scraped_at: new Date().toISOString(),
      }, { onConflict: 'place_id', ignoreDuplicates: true })

    if (error) { skipped++; continue }

    qualified++
  }

  // Update job record
  await supabaseAdmin
    .from('gmaps_scrape_jobs')
    .update({
      status: 'completed',
      total_found: rawPlaces.length,
      qualified,
      disqualified,
      completed_at: new Date().toISOString(),
    })
    .eq('id', jobId)

  return { qualified, disqualified, skipped }
}

export type { ScrapeTarget as GMapsScrapeTarget }
