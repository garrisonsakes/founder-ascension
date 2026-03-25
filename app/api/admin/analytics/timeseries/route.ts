import { NextRequest, NextResponse } from 'next/server'
import { getTimeSeries } from '@/lib/outbound/analytics'

export const dynamic = 'force-dynamic'

/** GET /api/admin/analytics/timeseries — time series for charts */
export async function GET(req: NextRequest) {
  const days = parseInt(req.nextUrl.searchParams.get('days') ?? '30')

  try {
    const data = await getTimeSeries(days)
    return NextResponse.json({ data })
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to fetch time series' },
      { status: 500 },
    )
  }
}
