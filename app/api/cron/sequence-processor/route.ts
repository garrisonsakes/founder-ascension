import { NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'
import { processNextStep } from '@/lib/outbound/sequence-engine'
import { SEQUENCE_BATCH_SIZE } from '@/lib/outbound/constants'

export const dynamic = 'force-dynamic'

/**
 * GET /api/cron/sequence-processor
 * Processes active sequences that are due to send their next step.
 */
export async function GET() {
  const now = new Date().toISOString()

  // Query active sequences that are due
  const { data: sequences, error } = await supabaseAdmin
    .from('outbound_sequences')
    .select('id')
    .eq('status', 'active')
    .lte('next_send_at', now)
    .order('next_send_at', { ascending: true })
    .limit(SEQUENCE_BATCH_SIZE)

  if (error) {
    console.error('[sequence-processor] Query error:', error)
    return NextResponse.json({ error: 'Query failed' }, { status: 500 })
  }

  if (!sequences || sequences.length === 0) {
    return NextResponse.json({ message: 'No sequences due', processed: 0 })
  }

  let processed = 0
  let failed = 0
  const errors: string[] = []

  for (const seq of sequences) {
    try {
      await processNextStep(seq.id)
      processed++
    } catch (err) {
      failed++
      const msg = err instanceof Error ? err.message : String(err)
      errors.push(`${seq.id}: ${msg}`)
      console.error(`[sequence-processor] Failed ${seq.id}:`, msg)
    }
  }

  return NextResponse.json({
    total: sequences.length,
    processed,
    failed,
    ...(errors.length > 0 && { errors }),
  })
}
