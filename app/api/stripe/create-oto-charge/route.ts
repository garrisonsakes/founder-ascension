import { NextRequest, NextResponse } from 'next/server'
import Stripe from 'stripe'
import { isRateLimited, getClientIp } from '@/lib/rate-limit'

function getStripe() {
  return new Stripe(process.env.STRIPE_SECRET_KEY || '', {
    apiVersion: '2026-02-25.clover',
  })
}

const VALID_PRODUCTS = new Set([
  'FA_Bloodwork_Decoder',
  'FA_Biological_OS',
  'FA_Protocol_Vault',
  'FA_Hormone_Foundation',
])

export async function POST(req: NextRequest) {
  const ip = getClientIp(req)
  if (isRateLimited(ip, 5, 60_000)) {
    return NextResponse.json({ error: 'Too many requests.' }, { status: 429 })
  }

  try {
    const stripe = getStripe()
    const { paymentIntentId, amount, productName } = await req.json()

    if (!paymentIntentId || typeof paymentIntentId !== 'string' || !paymentIntentId.startsWith('pi_')) {
      return NextResponse.json({ error: 'Invalid payment intent' }, { status: 400 })
    }
    if (!amount || typeof amount !== 'number' || amount < 1000 || amount > 30000) {
      return NextResponse.json({ error: 'Invalid amount' }, { status: 400 })
    }
    if (!productName || !VALID_PRODUCTS.has(productName)) {
      return NextResponse.json({ error: 'Invalid product' }, { status: 400 })
    }

    const originalPI = await stripe.paymentIntents.retrieve(paymentIntentId)

    // Ownership check — the PI ID must match the purchase token cookie
    const purchaseToken = req.cookies.get('fa_purchase_token')?.value
    if (!purchaseToken || purchaseToken !== paymentIntentId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
    }

    if (!originalPI.payment_method) {
      return NextResponse.json({ error: 'No payment method found on original purchase' }, { status: 400 })
    }

    // Inherit email + archetype from original PI so webhook can attribute correctly
    const inheritedMeta = originalPI.metadata || {}

    // Idempotency key prevents duplicate charges from double-clicks or retries
    const idempotencyKey = `${paymentIntentId}_${productName}`

    const otoIntent = await stripe.paymentIntents.create({
      amount,
      currency: 'usd',
      payment_method: originalPI.payment_method as string,
      customer: originalPI.customer as string | undefined,
      confirm: true,
      automatic_payment_methods: {
        enabled: true,
        allow_redirects: 'never',
      },
      metadata: {
        product: productName || 'FA_OTO',
        originalPaymentIntent: paymentIntentId,
        email: inheritedMeta.email || '',
        firstName: inheritedMeta.firstName || '',
        archetype: inheritedMeta.archetype || '',
      },
    }, { idempotencyKey })

    if (otoIntent.status === 'succeeded') {
      return NextResponse.json({ success: true, paymentIntentId: otoIntent.id })
    }

    return NextResponse.json({ error: 'Payment failed', status: otoIntent.status }, { status: 400 })
  } catch (err: any) {
    console.error('[create-oto-charge]', err)
    return NextResponse.json({ error: 'Charge failed' }, { status: 500 })
  }
}
