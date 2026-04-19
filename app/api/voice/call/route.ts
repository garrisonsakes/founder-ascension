import { NextRequest, NextResponse } from 'next/server'
import { initiateWebsitePitchCall, initiateFollowUpCall } from '@/lib/voice/bland-client'

export const dynamic = 'force-dynamic'

/** POST /api/voice/call — initiate an AI voice call for a prospect */
export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}))
  const { prospect_id, type = 'pitch', previous_outcome } = body as {
    prospect_id: string
    type?: 'pitch' | 'followup'
    previous_outcome?: string
  }

  if (!prospect_id) {
    return NextResponse.json({ error: 'prospect_id is required' }, { status: 400 })
  }

  try {
    if (type === 'followup') {
      const result = await initiateFollowUpCall(prospect_id, previous_outcome ?? 'voicemail')
      return NextResponse.json(result)
    }
    const result = await initiateWebsitePitchCall(prospect_id)
    return NextResponse.json(result)
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err)
    return NextResponse.json({ error: msg }, { status: 500 })
  }
}
