import { NextResponse } from 'next/server'
import { getDashboardKPIs } from '@/lib/outbound/analytics'

export const dynamic = 'force-dynamic'

/** GET /api/admin/analytics — dashboard KPIs */
export async function GET() {
  try {
    const kpis = await getDashboardKPIs()
    return NextResponse.json(kpis)
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to fetch KPIs' },
      { status: 500 },
    )
  }
}
