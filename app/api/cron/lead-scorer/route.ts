import { NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'
import { scoreAndUpdate } from '@/lib/outbound/lead-scorer'

export const dynamic = 'force-dynamic'

const BATCH_SIZE = 100

/**
 * GET /api/cron/lead-scorer
 * Re-scores leads that are new, enriched, or previously scored.
 */
export async function GET() {
  const { data: leads, error } = await supabaseAdmin
    .from('outbound_leads')
    .select('id')
    .in('status', ['new', 'enriched', 'scored'])
    .order('updated_at', { ascending: true })
    .limit(BATCH_SIZE)

  if (error) {
    console.error('[lead-scorer] Query error:', error)
    return NextResponse.json({ error: 'Query failed' }, { status: 500 })
  }

  if (!leads || leads.length === 0) {
    return NextResponse.json({ message: 'No leads to score', processed: 0 })
  }

  let processed = 0
  let failed = 0
  const errors: string[] = []

  for (const lead of leads) {
    try {
      await scoreAndUpdate(lead.id)
      processed++
    } catch (err) {
      failed++
      const msg = err instanceof Error ? err.message : String(err)
      errors.push(`${lead.id}: ${msg}`)
      console.error(`[lead-scorer] Failed ${lead.id}:`, msg)
    }
  }

  return NextResponse.json({
    total: leads.length,
    processed,
    failed,
    ...(errors.length > 0 && { errors }),
  })
}
