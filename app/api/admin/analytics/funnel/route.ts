import { NextResponse } from 'next/server'
import { getFunnelData } from '@/lib/outbound/analytics'

export const dynamic = 'force-dynamic'

/** GET /api/admin/analytics/funnel — conversion funnel data */
export async function GET() {
  try {
    const funnel = await getFunnelData()
    return NextResponse.json(funnel)
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to fetch funnel data' },
      { status: 500 },
    )
  }
}
