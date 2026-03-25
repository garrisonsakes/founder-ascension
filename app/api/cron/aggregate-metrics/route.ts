import { NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'

export const dynamic = 'force-dynamic'

/**
 * GET /api/cron/aggregate-metrics
 * Hourly rollup of automation pipeline metrics.
 */
export async function GET() {
  const now = new Date()
  const periodEnd = new Date(now.getFullYear(), now.getMonth(), now.getDate(), now.getHours())
  const periodStart = new Date(periodEnd.getTime() - 3600_000)

  // Fetch events in this period
  const { data: events } = await supabaseAdmin
    .from('automation_events')
    .select('node_id, step, duration_ms')
    .gte('created_at', periodStart.toISOString())
    .lt('created_at', periodEnd.toISOString())

  if (!events || events.length === 0) {
    return NextResponse.json({ message: 'No events in period', period: periodStart.toISOString() })
  }

  // Aggregate by node_id
  const agg = new Map<string, { total: number; errors: number; durations: number[] }>()

  for (const e of events) {
    const s = agg.get(e.node_id) ?? { total: 0, errors: 0, durations: [] }
    s.total++
    if (e.step === 'handler_failed' || e.step === 'error_routed') s.errors++
    if (e.duration_ms) s.durations.push(e.duration_ms)
    agg.set(e.node_id, s)
  }

  // Insert metrics
  const rows = Array.from(agg.entries()).map(([nodeId, s]) => ({
    source: nodeId,
    event_type: 'aggregate',
    period_start: periodStart.toISOString(),
    period_end: periodEnd.toISOString(),
    count: s.total,
    success_count: s.total - s.errors,
    error_count: s.errors,
    avg_duration_ms: s.durations.length > 0
      ? Math.round(s.durations.reduce((a, b) => a + b, 0) / s.durations.length)
      : null,
  }))

  await supabaseAdmin.from('automation_metrics').insert(rows)

  return NextResponse.json({ aggregated: rows.length, period: periodStart.toISOString() })
}
