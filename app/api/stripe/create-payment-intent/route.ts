import { NextRequest, NextResponse } from 'next/server'
import Stripe from 'stripe'
import { isRateLimited, getClientIp } from '@/lib/rate-limit'

function getStripe() {
  return new Stripe(process.env.STRIPE_SECRET_KEY || '', {
    apiVersion: '2026-02-25.clover',
  })
}

// Basic email validation
function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
}

export async function POST(req: NextRequest) {
  // Rate limit: 5 PI creations per IP per minute (prevents card testing)
  const ip = getClientIp(req)
  if (isRateLimited(ip, 5, 60_000)) {
    return NextResponse.json({ error: 'Too many requests. Please wait a moment.' }, { status: 429 })
  }

  try {
    const stripe = getStripe()
    const body = await req.json()
    const {
      amount, bumpIncluded, firstName, email, archetype, q9Tag, revenue, source,
      utm_source, utm_medium, utm_campaign, utm_content, fbclid, gclid, landingPage,
      checkoutEventId,
    } = body

    // Input validation
    if (!amount || typeof amount !== 'number' || amount < 1700 || amount > 10000) {
      return NextResponse.json({ error: 'Invalid amount' }, { status: 400 })
    }
    if (!email || !isValidEmail(String(email))) {
      return NextResponse.json({ error: 'Valid email required' }, { status: 400 })
    }

    const paymentIntent = await stripe.paymentIntents.create({
      amount,
      currency: 'usd',
      setup_future_usage: 'on_session',
      automatic_payment_methods: { enabled: true },
      metadata: {
        // Buyer identity
        firstName: firstName || '',
        email: email || '',
        archetype: archetype || '',
        q9Tag: q9Tag || '',
        revenue: revenue || '',
        source: source || '',
        bumpIncluded: bumpIncluded ? 'true' : 'false',
        product: 'FA_Audit_v1',
        // Full attribution — stored on PI for webhook access
        utm_source: utm_source || '',
        utm_medium: utm_medium || '',
        utm_campaign: utm_campaign || '',
        utm_content: utm_content || '',
        fbclid: fbclid || '',
        gclid: gclid || '',
        landingPage: landingPage || '',
        // For Pixel deduplication
        checkoutEventId: checkoutEventId || '',
      },
      receipt_email: email || undefined,
    })

    return NextResponse.json({
      clientSecret: paymentIntent.client_secret,
      paymentIntentId: paymentIntent.id,
    })
  } catch (err: any) {
    console.error('[create-payment-intent]', err)
    return NextResponse.json({ error: 'Checkout initialization failed' }, { status: 500 })
  }
}
