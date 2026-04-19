// Claude-powered website generator for Google Maps prospects.
// Generates a complete, production-quality single-page website as raw HTML.

import { supabaseAdmin } from '@/lib/supabase'

const ANTHROPIC_API_URL = 'https://api.anthropic.com/v1/messages'

interface ProspectInfo {
  id: string
  name: string
  category: string | null
  categories: string[]
  address: string | null
  city: string | null
  state: string | null
  phone: string | null
  rating: number | null
  review_count: number
  affordability_tier: string | null
  estimated_deal_value_low: number | null
}

function getColorScheme(tier: string | null): { primary: string; accent: string; bg: string; text: string } {
  switch (tier) {
    case 'tier1': return { primary: '#1a365d', accent: '#2b6cb0', bg: '#f7fafc', text: '#2d3748' }
    case 'tier2': return { primary: '#22543d', accent: '#276749', bg: '#f0fff4', text: '#2d3748' }
    default:      return { primary: '#553c9a', accent: '#6b46c1', bg: '#faf5ff', text: '#2d3748' }
  }
}

function getIndustryServices(categories: string[]): string[] {
  const cat = categories.join(' ').toLowerCase()
  if (/dental|dentist|orthodont/.test(cat))
    return ['General Dentistry', 'Teeth Whitening', 'Dental Implants', 'Invisalign', 'Emergency Dental', 'Cosmetic Dentistry']
  if (/medical|doctor|physician|urgent/.test(cat))
    return ['Primary Care', 'Preventive Medicine', 'Chronic Disease Management', 'Telehealth Visits', 'Lab Work', 'Physical Exams']
  if (/law|legal|attorney|lawyer/.test(cat))
    return ['Free Consultations', 'Contract Review', 'Business Law', 'Estate Planning', 'Litigation', 'Dispute Resolution']
  if (/hvac|heating|cooling|air conditioning/.test(cat))
    return ['AC Installation', 'Furnace Repair', 'Duct Cleaning', '24/7 Emergency Service', 'Maintenance Plans', 'Heat Pump Service']
  if (/plumb/.test(cat))
    return ['Emergency Plumbing', 'Drain Cleaning', 'Water Heater Install', 'Leak Detection', 'Pipe Repair', 'Bathroom Remodels']
  if (/electric/.test(cat))
    return ['Panel Upgrades', 'Wiring Installation', 'EV Charger Install', 'Generator Install', 'Lighting', 'Code Compliance']
  if (/roof/.test(cat))
    return ['Roof Installation', 'Roof Repair', 'Storm Damage', 'Free Inspections', 'Gutters', 'Flat Roofing']
  if (/real estate/.test(cat))
    return ['Buyer Representation', 'Seller Representation', 'Investment Properties', 'Market Analysis', 'Relocation Services', 'Property Management']
  if (/vet|animal/.test(cat))
    return ['Wellness Exams', 'Vaccinations', 'Surgery', 'Dental Cleanings', 'Emergency Care', 'Grooming']
  if (/chiro|physical therapy/.test(cat))
    return ['Chiropractic Adjustments', 'Sports Injury', 'Back Pain Relief', 'Neck Pain', 'Rehabilitation', 'Massage Therapy']
  if (/restaurant|dining|food/.test(cat))
    return ['Dine-In', 'Takeout & Delivery', 'Catering', 'Private Events', 'Happy Hour', 'Online Ordering']
  if (/salon|hair|beauty|barber/.test(cat))
    return ['Haircuts', 'Color & Highlights', 'Blowouts', 'Balayage', 'Keratin Treatment', 'Bridal Styling']
  if (/auto|mechanic|car/.test(cat))
    return ['Oil Changes', 'Brake Service', 'Engine Diagnostics', 'Tire Service', 'AC Repair', 'Transmission']
  if (/landscap|lawn/.test(cat))
    return ['Lawn Mowing', 'Landscaping Design', 'Sprinkler Systems', 'Tree Trimming', 'Mulching', 'Seasonal Cleanup']
  return ['Professional Service', 'Quality Results', 'Customer Support', 'Free Consultation', 'Same-Day Service', 'Licensed & Insured']
}

export async function generateWebsite(prospectId: string): Promise<string | null> {
  const apiKey = process.env.ANTHROPIC_API_KEY
  if (!apiKey) throw new Error('ANTHROPIC_API_KEY not set')

  // Fetch prospect
  const { data: prospect, error } = await supabaseAdmin
    .from('gmaps_prospects')
    .select('id, name, category, categories, address, city, state, phone, rating, review_count, affordability_tier, estimated_deal_value_low')
    .eq('id', prospectId)
    .single()

  if (error || !prospect) throw new Error(`Prospect ${prospectId} not found`)
  const p = prospect as ProspectInfo

  // Mark as building
  await supabaseAdmin
    .from('gmaps_prospects')
    .update({ status: 'site_building' })
    .eq('id', prospectId)

  const colors = getColorScheme(p.affordability_tier)
  const services = getIndustryServices(p.categories || (p.category ? [p.category] : []))
  const previewDomain = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://your-domain.com'
  const claimUrl = `${previewDomain}/claim/${prospectId}`
  const phone = p.phone ?? '(555) 000-0000'
  const address = [p.address, p.city, p.state].filter(Boolean).join(', ')
  const stars = p.rating ? '⭐'.repeat(Math.round(p.rating)) : '⭐⭐⭐⭐⭐'

  const prompt = `You are an expert web designer. Generate a COMPLETE, SINGLE-FILE HTML website for this local business. The site must be stunning, professional, and conversion-optimized.

Business Details:
- Name: ${p.name}
- Type: ${p.category ?? p.categories?.[0] ?? 'Local Business'}
- Address: ${address || 'Local Area'}
- Phone: ${phone}
- Google Rating: ${p.rating ?? 'N/A'} (${p.review_count} reviews)
- Services: ${services.join(', ')}

Design Requirements:
- Primary color: ${colors.primary}
- Accent color: ${colors.accent}
- Background: ${colors.bg}
- Text: ${colors.text}
- Modern, clean, mobile-first responsive design
- Professional typography (use Google Fonts - Inter or Plus Jakarta Sans)
- Hero section with business name, tagline, and prominent phone number CTA
- Services section with 6 service cards with icons (use inline SVG)
- Social proof section with star rating and review count
- About section with trust signals (licensed, insured, years in business)
- Contact section with phone, address, hours
- Sticky header with phone number
- One prominent "Claim This Website" button that links to: ${claimUrl}
- The claim button should say: "This is YOUR website - Claim it FREE today"
- Footer with all contact info and copyright

Requirements:
- ALL CSS must be in a <style> tag in the <head>
- NO external CSS frameworks
- Google Fonts CDN link is OK
- Smooth scroll behavior
- Hover effects on cards and buttons
- Mobile hamburger menu (pure JS)
- Schema.org LocalBusiness JSON-LD in the <head>
- Open Graph meta tags

Output ONLY the complete HTML. No markdown, no explanation. Start with <!DOCTYPE html>.`

  const res = await fetch(ANTHROPIC_API_URL, {
    method: 'POST',
    headers: {
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
      'content-type': 'application/json',
      'anthropic-beta': 'prompt-caching-2024-07-31',
    },
    body: JSON.stringify({
      model: 'claude-sonnet-4-6',
      max_tokens: 8000,
      messages: [{ role: 'user', content: prompt }],
    }),
  })

  if (!res.ok) {
    const err = await res.text()
    throw new Error(`Anthropic API error ${res.status}: ${err}`)
  }

  const data = await res.json()
  const html = (data.content?.[0]?.text ?? '').trim()
  const tokensUsed = data.usage?.output_tokens ?? 0

  if (!html.startsWith('<!DOCTYPE') && !html.startsWith('<html')) {
    throw new Error('Claude did not return valid HTML')
  }

  // Persist website
  const { data: site, error: siteErr } = await supabaseAdmin
    .from('prospect_websites')
    .insert({
      prospect_id: prospectId,
      html,
      business_name: p.name,
      business_category: p.category ?? p.categories?.[0] ?? null,
      services,
      generated_by: 'claude-sonnet-4-6',
      generation_tokens_used: tokensUsed,
      status: 'generated',
    })
    .select('id')
    .single()

  if (siteErr || !site) throw new Error('Failed to save generated website')

  const previewUrl = `${previewDomain}/preview/${site.id}`

  // Update website with preview URL
  await supabaseAdmin
    .from('prospect_websites')
    .update({ preview_url: previewUrl })
    .eq('id', site.id)

  // Update prospect
  await supabaseAdmin
    .from('gmaps_prospects')
    .update({
      status: 'site_ready',
      website_id: site.id,
      preview_url: previewUrl,
    })
    .eq('id', prospectId)

  return previewUrl
}

export async function getGeneratedHtml(websiteId: string): Promise<string | null> {
  const { data } = await supabaseAdmin
    .from('prospect_websites')
    .select('html, prospect_id')
    .eq('id', websiteId)
    .single()

  if (data?.html) {
    // Track view
    await supabaseAdmin
      .from('prospect_websites')
      .update({
        preview_views: supabaseAdmin.rpc('increment', { row_id: websiteId }),
        last_viewed_at: new Date().toISOString(),
      })
      .eq('id', websiteId)
  }

  return data?.html ?? null
}
