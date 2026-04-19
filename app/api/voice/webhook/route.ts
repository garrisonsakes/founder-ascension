import { NextRequest, NextResponse } from 'next/server'
import { handleCallWebhook } from '@/lib/voice/bland-client'

export const dynamic = 'force-dynamic'

/** POST /api/voice/webhook — Bland.ai call completion webhook */
export async function POST(req: NextRequest) {
  let payload: Record<string, unknown>
  try {
    payload = await req.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 })
  }

  try {
    await handleCallWebhook(payload)
    return NextResponse.json({ received: true })
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err)
    console.error('[voice/webhook]', msg)
    return NextResponse.json({ error: msg }, { status: 500 })
  }
}
