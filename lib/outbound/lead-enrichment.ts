import { supabaseAdmin } from '@/lib/supabase'

/** Enrich a lead using Apollo.io API. */
export async function enrichWithApollo(email: string): Promise<Record<string, unknown> | null> {
  const apiKey = process.env.APOLLO_API_KEY
  if (!apiKey) return null

  try {
    const res = await fetch('https://api.apollo.io/v1/people/match', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-cache' },
      body: JSON.stringify({ api_key: apiKey, email }),
    })

    if (!res.ok) return null
    const data = await res.json()
    if (!data.person) return null

    return {
      apollo_id: data.person.id,
      first_name: data.person.first_name,
      last_name: data.person.last_name,
      title: data.person.title,
      company: data.person.organization?.name,
      industry: data.person.organization?.industry,
      employee_count: data.person.organization?.estimated_num_employees,
      linkedin_url: data.person.linkedin_url,
      domain: data.person.organization?.primary_domain,
    }
  } catch {
    return null
  }
}

/** Enrich a lead using Clay API. */
export async function enrichWithClay(email: string): Promise<Record<string, unknown> | null> {
  const apiKey = process.env.CLAY_API_KEY
  if (!apiKey) return null

  try {
    const res = await fetch('https://api.clay.com/v1/enrichment', {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ email }),
    })

    if (!res.ok) return null
    return await res.json()
  } catch {
    return null
  }
}

/** Run enrichment pipeline on a lead. Updates the lead record in Supabase. */
export async function enrichLead(leadId: string): Promise<void> {
  const { data: lead } = await supabaseAdmin
    .from('outbound_leads')
    .select('email, enrichment_data')
    .eq('id', leadId)
    .single()

  if (!lead) return

  // Try Apollo first, then Clay
  const apolloData = await enrichWithApollo(lead.email)
  const clayData = !apolloData ? await enrichWithClay(lead.email) : null
  const enrichment = apolloData ?? clayData

  if (!enrichment) return

  const updates: Record<string, unknown> = {
    enrichment_data: { ...(lead.enrichment_data ?? {}), ...enrichment },
    status: 'enriched',
    updated_at: new Date().toISOString(),
  }

  // Map enrichment fields to lead columns
  if (enrichment.first_name) updates.first_name = enrichment.first_name
  if (enrichment.last_name) updates.last_name = enrichment.last_name
  if (enrichment.company) updates.company = enrichment.company
  if (enrichment.title) updates.title = enrichment.title
  if (enrichment.industry) updates.industry = enrichment.industry
  if (enrichment.employee_count) updates.employee_count = enrichment.employee_count
  if (enrichment.linkedin_url) updates.linkedin_url = enrichment.linkedin_url
  if (enrichment.domain) updates.domain = enrichment.domain
  if (enrichment.apollo_id) updates.apollo_id = enrichment.apollo_id

  await supabaseAdmin.from('outbound_leads').update(updates).eq('id', leadId)
}
