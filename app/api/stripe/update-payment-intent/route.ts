import { NextRequest, NextResponse } from 'next/server'
import Stripe from 'stripe'
import { isRateLimited, getClientIp } from '@/lib/rate-limit'

function getStripe() {
  return new Stripe(process.env.STRIPE_SECRET_KEY || '', {
    apiVersion: '2026-02-25.clover',
  })
}

// Updates amount and metadata on an existing payment intent (e.g. when bump is toggled)
export async function POST(req: NextRequest) {
  const ip = getClientIp(req)
  if (isRateLimited(ip, 10, 60_000)) {
    return NextResponse.json({ error: 'Too many requests.' }, { status: 429 })
  }

  try {
    const stripe = getStripe()
    const { paymentIntentId, amount, bumpIncluded } = await req.json()

    if (!paymentIntentId || typeof paymentIntentId !== 'string' || !paymentIntentId.startsWith('pi_')) {
      return NextResponse.json({ error: 'Invalid payment intent' }, { status: 400 })
    }
    if (!amount || typeof amount !== 'number' || amount < 1700 || amount > 10000) {
      return NextResponse.json({ error: 'Invalid amount' }, { status: 400 })
    }

    // Verify PI hasn't been paid yet (only allow updates on pending PIs)
    const existing = await stripe.paymentIntents.retrieve(paymentIntentId)
    if (existing.status !== 'requires_payment_method' && existing.status !== 'requires_confirmation') {
      return NextResponse.json({ error: 'Payment already processed' }, { status: 400 })
    }

    const updated = await stripe.paymentIntents.update(paymentIntentId, {
      amount,
      metadata: { bumpIncluded: bumpIncluded ? 'true' : 'false' },
    })

    return NextResponse.json({ success: true, amount: updated.amount })
  } catch (err: any) {
    console.error('[update-payment-intent]', err)
    return NextResponse.json({ error: 'Update failed' }, { status: 500 })
  }
}
