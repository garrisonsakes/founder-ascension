import { supabaseAdmin } from '@/lib/supabase'

interface DedupResult {
  isNew: boolean
  existingId?: string
}

/** Check if a lead already exists by email. */
export async function checkDuplicate(email: string): Promise<DedupResult> {
  const { data } = await supabaseAdmin
    .from('outbound_leads')
    .select('id')
    .eq('email', email.toLowerCase().trim())
    .maybeSingle()

  return data ? { isNew: false, existingId: data.id } : { isNew: true }
}

/** Deduplicate a batch of emails. Returns map of email → existing lead ID. */
export async function dedupBatch(emails: string[]): Promise<Map<string, string>> {
  const normalized = emails.map(e => e.toLowerCase().trim())
  const { data } = await supabaseAdmin
    .from('outbound_leads')
    .select('id, email')
    .in('email', normalized)

  const existing = new Map<string, string>()
  for (const row of data ?? []) {
    existing.set(row.email, row.id)
  }
  return existing
}

/** Merge enrichment data from a new source into an existing lead. */
export async function mergeEnrichment(
  leadId: string,
  newData: Record<string, unknown>,
  sourceField: string,
  sourceId: string,
): Promise<void> {
  const { data: existing } = await supabaseAdmin
    .from('outbound_leads')
    .select('enrichment_data')
    .eq('id', leadId)
    .single()

  const merged = { ...(existing?.enrichment_data ?? {}), ...newData }

  await supabaseAdmin.from('outbound_leads')
    .update({
      enrichment_data: merged,
      [sourceField]: sourceId,
      updated_at: new Date().toISOString(),
    })
    .eq('id', leadId)
}
