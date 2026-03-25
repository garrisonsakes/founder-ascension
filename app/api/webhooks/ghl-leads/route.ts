import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'
import { isSuppressed } from '@/lib/outbound/suppression'
import { checkDuplicate } from '@/lib/outbound/dedup'

/**
 * POST /api/webhooks/ghl-leads
 * Receives warm leads from GoHighLevel (GHL).
 * Parse lead data, check suppression, dedup, insert into outbound_leads.
 */
export async function POST(req: NextRequest) {
  let parsed: Record<string, unknown>
  try {
    parsed = await req.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 })
  }

  // Parse lead data from GHL payload
  const email = ((parsed.email ?? parsed.contact_email) as string | undefined)?.toLowerCase().trim()
  const firstName = (parsed.first_name ?? parsed.firstName ?? parsed.name) as string | undefined
  const lastName = (parsed.last_name ?? parsed.lastName) as string | undefined
  const tags = (parsed.tags ?? []) as string[]
  const company = (parsed.company ?? parsed.company_name) as string | undefined
  const phone = (parsed.phone ?? parsed.contact_phone) as string | undefined
  const ghlContactId = (parsed.contact_id ?? parsed.id) as string | undefined

  if (!email) {
    return NextResponse.json({ error: 'Missing email' }, { status: 422 })
  }

  // 1. Suppression check
  if (await isSuppressed(email)) {
    return NextResponse.json({ status: 'suppressed', email })
  }

  // 2. Dedup check
  const dedup = await checkDuplicate(email)
  if (!dedup.isNew) {
    // Update existing lead with GHL source info
    await supabaseAdmin
      .from('outbound_leads')
      .update({
        ghl_contact_id: ghlContactId,
        tags,
        updated_at: new Date().toISOString(),
      })
      .eq('id', dedup.existingId!)

    return NextResponse.json({ status: 'duplicate', existingId: dedup.existingId, email })
  }

  // 3. Insert new lead
  const { data: newLead, error } = await supabaseAdmin
    .from('outbound_leads')
    .insert({
      email,
      first_name: firstName ?? null,
      last_name: lastName ?? null,
      company: company ?? null,
      tags,
      source: 'ghl',
      ghl_contact_id: ghlContactId ?? null,
      status: 'new',
      enrichment_data: parsed,
      icp_score: 0,
      engagement_score: 0,
      intent_score: 0,
      composite_score: 0,
    })
    .select('id')
    .single()

  if (error) {
    console.error('[ghl-leads] Insert error:', error)
    return NextResponse.json({ error: 'Insert failed' }, { status: 500 })
  }

  return NextResponse.json({ status: 'created', leadId: newLead.id, email })
}
