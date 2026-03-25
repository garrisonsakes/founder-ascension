import { NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'
import { processIndoctrinationStep } from '@/lib/outbound/indoctrination-engine'

export const dynamic = 'force-dynamic'

/**
 * GET /api/cron/indoctrination-processor
 * Process due indoctrination sequence steps (pre-call + post-call nurture).
 * Run every 15 minutes.
 */
export async function GET() {
  const { data: dueSequences } = await supabaseAdmin
    .from('indoctrination_sequences')
    .select('id')
    .eq('status', 'active')
    .lte('next_send_at', new Date().toISOString())
    .limit(25)

  const results: Array<{ id: string; status: string }> = []

  for (const seq of dueSequences ?? []) {
    try {
      await processIndoctrinationStep(seq.id)
      results.push({ id: seq.id, status: 'processed' })
    } catch (err) {
      results.push({ id: seq.id, status: `error: ${String(err)}` })
    }
  }

  return NextResponse.json({ processed: results.length, results })
}
