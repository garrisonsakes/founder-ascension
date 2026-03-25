import { supabaseAdmin } from '@/lib/supabase'

export interface EnrichmentContext {
  clientId?: string
  practitionerId?: string
  leadEmail?: string
  metadata: Record<string, unknown>
}

/**
 * Enrichment pipeline — resolves foreign keys and attaches metadata.
 * Runs enrichment steps in sequence; each step can add to the context.
 */
export async function enrichEvent(
  payload: Record<string, unknown>,
): Promise<EnrichmentContext> {
  const ctx: EnrichmentContext = { metadata: {} }

  // Step 1: Resolve client by email
  const email = extractEmail(payload)
  if (email) {
    ctx.leadEmail = email
    const { data: client } = await supabaseAdmin
      .from('clients')
      .select('id, practitioner_id')
      .eq('email', email)
      .maybeSingle()

    if (client) {
      ctx.clientId = client.id
      ctx.practitionerId = client.practitioner_id ?? undefined
    }
  }

  // Step 2: Resolve by lead_id if present
  const leadId = payload.lead_id as string | undefined
  if (leadId && !ctx.clientId) {
    ctx.metadata.closeLeadId = leadId
  }

  // Step 3: Attach source info
  if (payload.source) ctx.metadata.source = payload.source
  if (payload.utm_source) ctx.metadata.utmSource = payload.utm_source

  return ctx
}

function extractEmail(payload: Record<string, unknown>): string | undefined {
  if (typeof payload.email === 'string') return payload.email

  // Close.com nested contacts
  const contacts = payload.contacts as Array<{ emails?: Array<{ email: string }> }> | undefined
  if (contacts?.[0]?.emails?.[0]?.email) return contacts[0].emails[0].email

  return undefined
}
