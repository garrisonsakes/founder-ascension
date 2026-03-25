import { NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'
import { enrichLead } from '@/lib/outbound/lead-enrichment'

export const dynamic = 'force-dynamic'

const ENRICHMENT_BATCH_SIZE = 20

/**
 * GET /api/cron/enrichment-processor
 * Enriches new leads via Apollo/Clay pipeline.
 */
export async function GET() {
  const { data: leads, error } = await supabaseAdmin
    .from('outbound_leads')
    .select('id')
    .eq('status', 'new')
    .order('created_at', { ascending: true })
    .limit(ENRICHMENT_BATCH_SIZE)

  if (error) {
    console.error('[enrichment-processor] Query error:', error)
    return NextResponse.json({ error: 'Query failed' }, { status: 500 })
  }

  if (!leads || leads.length === 0) {
    return NextResponse.json({ message: 'No leads to enrich', processed: 0 })
  }

  let processed = 0
  let failed = 0
  const errors: string[] = []

  for (const lead of leads) {
    try {
      await enrichLead(lead.id)
      processed++
    } catch (err) {
      failed++
      const msg = err instanceof Error ? err.message : String(err)
      errors.push(`${lead.id}: ${msg}`)
      console.error(`[enrichment-processor] Failed ${lead.id}:`, msg)
    }
  }

  return NextResponse.json({
    total: leads.length,
    processed,
    failed,
    ...(errors.length > 0 && { errors }),
  })
}
