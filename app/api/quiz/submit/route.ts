import { NextRequest, NextResponse } from 'next/server'
import { isRateLimited, getClientIp } from '@/lib/rate-limit'

const GHL_WEBHOOK_URL = process.env.GHL_WEBHOOK_URL || ''

const VALID_ARCHETYPES = new Set(['DD', 'FO', 'HHP', 'TA', 'RO'])

export async function POST(req: NextRequest) {
  // Rate limit: 3 quiz submits per IP per minute
  const ip = getClientIp(req)
  if (isRateLimited(ip, 3, 60_000)) {
    return NextResponse.json({ error: 'Too many requests.' }, { status: 429 })
  }

  try {
    const body = await req.json()
    const { firstName, email, scores, winner, q9Tag, answers } = body

    if (!email || !winner) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    // Validate archetype value to prevent injection
    if (!VALID_ARCHETYPES.has(winner)) {
      return NextResponse.json({ error: 'Invalid archetype' }, { status: 400 })
    }

    // Optional: send lead to GHL before purchase (for abandon flow)
    if (GHL_WEBHOOK_URL) {
      fetch(GHL_WEBHOOK_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          firstName,
          email,
          archetype: winner,
          q9WoundTag: q9Tag,
          eventType: 'QuizComplete',
          tags: [`FA_QuizComplete`, `FA_Archetype_${winner}`, q9Tag].filter(Boolean),
        }),
      }).catch(() => {})  // non-blocking
    }

    return NextResponse.json({ success: true })
  } catch (err: any) {
    console.error('[quiz/submit]', err)
    return NextResponse.json({ error: 'Submission failed' }, { status: 500 })
  }
}
