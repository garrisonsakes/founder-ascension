import { NextRequest, NextResponse } from 'next/server'
import { Resend } from 'resend'
import { createElement } from 'react'
import PurchaseConfirmationEmail from '@/emails/PurchaseConfirmation'
import { ARCHETYPES } from '@/lib/archetypes'
import type { ArchetypeKey } from '@/lib/archetypes'
import { isRateLimited, getClientIp } from '@/lib/rate-limit'

function getResend() {
  return new Resend(process.env.RESEND_API_KEY)
}

export async function POST(req: NextRequest) {
  // Internal-only endpoint: verify caller knows the internal secret
  const internalSecret = process.env.INTERNAL_API_KEY
  const authHeader = req.headers.get('authorization')
  if (internalSecret && authHeader !== `Bearer ${internalSecret}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
  }

  // Rate limit: 3 emails per IP per minute (prevents abuse)
  const ip = getClientIp(req)
  if (isRateLimited(ip, 3, 60_000)) {
    return NextResponse.json({ error: 'Too many requests.' }, { status: 429 })
  }

  try {
    const {
      firstName,
      email,
      archetype,
      orderTotal,
      bumpIncluded = false,
      oto1 = false,
      oto2 = false,
      oto3 = false,
    } = await req.json()

    if (!email || !firstName) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    if (!process.env.RESEND_API_KEY) {
      console.warn('[email] RESEND_API_KEY not set — skipping email send')
      return NextResponse.json({ success: true, skipped: true })
    }

    const archetypeName = archetype
      ? (ARCHETYPES[archetype as ArchetypeKey]?.name || archetype)
      : 'Founder'

    const resend = getResend()

    // Resend v2+ accepts a `react` prop — renders server-side internally
    const fromEmail = process.env.RESEND_FROM_EMAIL || 'garrison@founderascension.com'
    const { data, error } = await resend.emails.send({
      from: `Garrison Sakes <${fromEmail}>`,
      to: email,
      subject: `${firstName}, your biological performance audit is ready`,
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      react: createElement(PurchaseConfirmationEmail, {
        firstName,
        email,
        archetype,
        archetypeName,
        orderTotal,
        bumpIncluded,
        oto1,
        oto2,
        oto3,
      }) as any,
      replyTo: 'garrison@founderascension.com',
    })

    if (error) {
      console.error('[email] Resend error:', error)
      return NextResponse.json({ error: 'Email send failed' }, { status: 500 })
    }

    return NextResponse.json({ success: true, id: data?.id })
  } catch (err) {
    console.error('[email] Unexpected error:', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
