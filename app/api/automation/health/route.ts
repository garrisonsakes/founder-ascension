import { NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'

export const dynamic = 'force-dynamic'

/**
 * GET /api/automation/health
 * Aggregated pipeline health — Supabase connectivity, failure rates, circuit breaker states, queue depth.
 */
export async function GET() {
  const checks: Record<string, { ok: boolean; detail?: string }> = {}

  // 1. Supabase connectivity
  try {
    const { error } = await supabaseAdmin.from('webhook_failures').select('event_id').limit(1)
    checks.supabase = error ? { ok: false, detail: error.message } : { ok: true }
  } catch (err) {
    checks.supabase = { ok: false, detail: String(err) }
  }

  // 2. Webhook failure rate (last hour)
  try {
    const oneHourAgo = new Date(Date.now() - 3600_000).toISOString()
    const { count: failCount } = await supabaseAdmin
      .from('webhook_failures')
      .select('*', { count: 'exact', head: true })
      .eq('resolved', false)
      .gte('created_at', oneHourAgo)

    checks.failureRate = {
      ok: (failCount ?? 0) < 50,
      detail: `${failCount ?? 0} unresolved failures in last hour`,
    }
  } catch {
    checks.failureRate = { ok: true, detail: 'Unable to check' }
  }

  // 3. Queue depth (pending retries)
  try {
    const { count } = await supabaseAdmin
      .from('webhook_failures')
      .select('*', { count: 'exact', head: true })
      .eq('resolved', false)
      .lt('retry_count', 5)

    checks.queueDepth = {
      ok: (count ?? 0) < 100,
      detail: `${count ?? 0} pending retries`,
    }
  } catch {
    checks.queueDepth = { ok: true, detail: 'Unable to check' }
  }

  // 4. Circuit breaker states
  try {
    const { data: breakers } = await supabaseAdmin
      .from('circuit_breaker_state')
      .select('service, state')

    const openBreakers = (breakers ?? []).filter(b => b.state === 'OPEN')
    checks.circuitBreakers = {
      ok: openBreakers.length === 0,
      detail: openBreakers.length > 0
        ? `OPEN: ${openBreakers.map(b => b.service).join(', ')}`
        : 'All circuits closed',
    }
  } catch {
    checks.circuitBreakers = { ok: true, detail: 'No circuit breaker table yet' }
  }

  const allOk = Object.values(checks).every(c => c.ok)
  const anyFail = Object.values(checks).some(c => !c.ok)

  return NextResponse.json({
    status: allOk ? 'healthy' : anyFail ? 'unhealthy' : 'degraded',
    checks,
  })
}
