import { NextRequest, NextResponse } from 'next/server'
import Stripe from 'stripe'
import { isRateLimited, getClientIp } from '@/lib/rate-limit'

function getStripe() {
  return new Stripe(process.env.STRIPE_SECRET_KEY || '', {
    apiVersion: '2026-02-25.clover',
  })
}

export async function POST(req: NextRequest) {
  const ip = getClientIp(req)
  if (isRateLimited(ip, 5, 60_000)) {
    return NextResponse.json({ error: 'Too many requests.' }, { status: 429 })
  }

  try {
    const { paymentIntentId } = await req.json()
    if (!paymentIntentId || typeof paymentIntentId !== 'string' || !paymentIntentId.startsWith('pi_')) {
      return NextResponse.json({ error: 'Invalid payment intent' }, { status: 400 })
    }

    // Ownership check: cookie may not be set yet on 3DS return, so also check
    // that the request comes from our own origin via Referer header
    const purchaseToken = req.cookies.get('fa_purchase_token')?.value
    const referer = req.headers.get('referer') || ''
    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || ''
    // Use URL origin comparison to prevent bypass via crafted domains (e.g. founderascension.com.evil.com)
    let isOwnOrigin = false
    try {
      if (siteUrl && referer) {
        isOwnOrigin = new URL(referer).origin === new URL(siteUrl).origin
      }
    } catch { /* invalid URL — fail closed */ }
    if (!isOwnOrigin && (!purchaseToken || purchaseToken !== paymentIntentId)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
    }

    const stripe = getStripe()
    const pi = await stripe.paymentIntents.retrieve(paymentIntentId)

    if (pi.status !== 'succeeded') {
      return NextResponse.json({ error: 'Payment not succeeded' }, { status: 400 })
    }

    return NextResponse.json({
      bumpIncluded: pi.metadata?.bumpIncluded === 'true',
      checkoutEventId: pi.metadata?.checkoutEventId || null,
      email: pi.metadata?.email || null,
      firstName: pi.metadata?.firstName || null,
    })
  } catch (err: any) {
    console.error('[get-pi-meta] Error:', err.message)
    return NextResponse.json({ error: 'Failed to retrieve PI' }, { status: 500 })
  }
}
