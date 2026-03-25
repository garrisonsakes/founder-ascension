import { NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'
import { nodes } from '@/lib/automation/graph-data'

export const dynamic = 'force-dynamic'

/**
 * GET /api/automation/status
 * Returns per-node health, throughput, and error rate for the visual map.
 */
export async function GET() {
  const oneHourAgo = new Date(Date.now() - 3600_000).toISOString()

  // Fetch recent automation events grouped by node
  const { data: events } = await supabaseAdmin
    .from('automation_events')
    .select('node_id, step')
    .gte('created_at', oneHourAgo)

  // Aggregate per-node
  const nodeStats = new Map<string, { total: number; errors: number; lastAt: string | null }>()

  for (const e of events ?? []) {
    const s = nodeStats.get(e.node_id) ?? { total: 0, errors: 0, lastAt: null }
    s.total++
    if (e.step === 'handler_failed' || e.step === 'error_routed') s.errors++
    nodeStats.set(e.node_id, s)
  }

  // Build response for all nodes
  const statuses = nodes.map(node => {
    const s = nodeStats.get(node.id)
    const errorRate = s ? (s.total > 0 ? s.errors / s.total : 0) : 0
    return {
      nodeId: node.id,
      health: !s ? 'unknown' : errorRate > 0.5 ? 'unhealthy' : errorRate > 0.1 ? 'degraded' : 'healthy',
      eventsPerHour: s?.total ?? 0,
      errorRate,
      lastEventAt: s?.lastAt ?? null,
    }
  })

  return NextResponse.json(statuses)
}
