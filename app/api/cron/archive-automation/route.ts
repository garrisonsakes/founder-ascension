import { NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'

export const dynamic = 'force-dynamic'

/**
 * GET /api/cron/archive-automation
 * Lifecycle management — archive old resolved failures, prune old events.
 */
export async function GET() {
  const thirtyDaysAgo = new Date(Date.now() - 30 * 86400_000).toISOString()
  const ninetyDaysAgo = new Date(Date.now() - 90 * 86400_000).toISOString()
  const results: Record<string, number> = {}

  // 1. Archive resolved webhook failures older than 30 days
  const { data: oldFailures } = await supabaseAdmin
    .from('webhook_failures')
    .select('*')
    .eq('resolved', true)
    .lt('resolved_at', thirtyDaysAgo)
    .limit(500)

  if (oldFailures && oldFailures.length > 0) {
    const archiveRows = oldFailures.map(f => ({ ...f, archived_at: new Date().toISOString() }))
    await supabaseAdmin.from('webhook_failures_archive').insert(archiveRows)
    await supabaseAdmin
      .from('webhook_failures')
      .delete()
      .eq('resolved', true)
      .lt('resolved_at', thirtyDaysAgo)
    results.archivedFailures = oldFailures.length
  }

  // 2. Prune automation_events older than 90 days
  const { count } = await supabaseAdmin
    .from('automation_events')
    .delete({ count: 'exact' })
    .lt('created_at', ninetyDaysAgo)

  results.prunedEvents = count ?? 0

  return NextResponse.json({ message: 'Archival complete', results })
}
