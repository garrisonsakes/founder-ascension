import { NextRequest, NextResponse } from 'next/server'
import { generateWebsite } from '@/lib/website-builder/generator'

export const dynamic = 'force-dynamic'
export const maxDuration = 60

/** POST /api/website-builder/generate — generate a website for a prospect */
export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}))
  const { prospect_id } = body as { prospect_id: string }

  if (!prospect_id) {
    return NextResponse.json({ error: 'prospect_id is required' }, { status: 400 })
  }

  try {
    const previewUrl = await generateWebsite(prospect_id)
    return NextResponse.json({ previewUrl, success: true })
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err)
    return NextResponse.json({ error: msg }, { status: 500 })
  }
}
