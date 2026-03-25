import { NextRequest, NextResponse } from 'next/server'
import Stripe from 'stripe'
import { GHL_TAGS } from '@/lib/constants'
import { createWhopMembership, WHOP_PRODUCTS } from '@/lib/whop'
import crypto from 'crypto'

function getStripe() {
  return new Stripe(process.env.STRIPE_SECRET_KEY || '', {
    apiVersion: '2026-02-25.clover',
  })
}

const GHL_WEBHOOK_URL = process.env.GHL_WEBHOOK_URL || ''

async function postToGHL(payload: Record<string, unknown>) {
  if (!GHL_WEBHOOK_URL) return
  await fetch(GHL_WEBHOOK_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  }).catch(e => console.error('[webhook] GHL POST failed:', e))
}

/**
 * Meta Conversions API — server-side buyer event (highest data quality)
 * This is the authoritative Purchase signal — fires only on verified Stripe confirmation.
 * Deduplicated with client-side pixel via event_id.
 */
async function sendMetaConversionsEvent({
  email,
  value,
  currency = 'USD',
  eventName = 'Purchase',
  eventId,
  fbclid,
  sourceUrl,
}: {
  email: string
  value: number
  currency?: string
  eventName?: string
  eventId?: string
  fbclid?: string
  sourceUrl?: string
}) {
  const pixelId = process.env.NEXT_PUBLIC_META_PIXEL_ID
  const accessToken = process.env.META_CONVERSIONS_API_TOKEN

  if (!pixelId || !accessToken) return

  // Hash email with SHA-256 (required by Meta)
  const hashedEmail = crypto.createHash('sha256').update(email.toLowerCase().trim()).digest('hex')

  const eventData = {
    data: [
      {
        event_name: eventName,
        event_time: Math.floor(Date.now() / 1000),
        event_id: eventId || `fa_${Date.now()}_${Math.random().toString(36).slice(2)}`,
        event_source_url: sourceUrl || process.env.NEXT_PUBLIC_SITE_URL || '',
        action_source: 'website',
        user_data: {
          em: [hashedEmail],
          ...(fbclid ? { fbc: `fb.1.${Date.now()}.${fbclid}` } : {}),
        },
        custom_data: {
          value,
          currency,
          content_name: 'FA_Biological_Audit',
          content_ids: ['fa_audit_v1'],
          content_type: 'product',
          num_items: 1,
        },
      },
    ],
    test_event_code: process.env.META_TEST_EVENT_CODE || undefined,
  }

  try {
    await fetch(
      `https://graph.facebook.com/v20.0/${pixelId}/events`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${accessToken}`,
        },
        body: JSON.stringify(eventData),
      }
    )
  } catch (e) {
    console.error('[webhook] Meta Conversions API failed:', e)
  }
}

// Simple in-memory idempotency guard — prevents duplicate processing on Stripe retries
const processedEvents = new Map<string, number>()
const IDEMPOTENCY_TTL = 60 * 60 * 1000 // 1 hour

function markProcessed(eventId: string) {
  processedEvents.set(eventId, Date.now())
  // Prune old entries
  if (processedEvents.size > 500) {
    const cutoff = Date.now() - IDEMPOTENCY_TTL
    for (const [k, v] of processedEvents) {
      if (v < cutoff) processedEvents.delete(k)
    }
  }
}

export async function POST(req: NextRequest) {
  const stripe = getStripe()
  const body = await req.text()
  const sig = req.headers.get('stripe-signature') || ''

  let event: Stripe.Event

  try {
    event = stripe.webhooks.constructEvent(body, sig, process.env.STRIPE_WEBHOOK_SECRET || '')
  } catch (err: any) {
    console.error('[webhook] Signature verification failed:', err.message)
    return NextResponse.json({ error: 'Webhook signature failed' }, { status: 400 })
  }

  // Idempotency — skip if already processed
  if (processedEvents.has(event.id)) {
    return NextResponse.json({ received: true, deduplicated: true })
  }
  markProcessed(event.id)

  // ── Refund handler — 30-day guarantee fulfilled ──────────────────────────
  if (event.type === 'charge.refunded') {
    const charge = event.data.object as Stripe.Charge
    const meta = charge.metadata
    const email = meta?.email || ''

    if (email) {
      // Notify GHL so automation can revoke access + tag as refunded
      await postToGHL({
        email,
        firstName: meta?.firstName || '',
        archetype: meta?.archetype || '',
        tags: ['FA_Refunded'],
        refunded: true,
        refundAmount: (charge.amount_refunded || 0) / 100,
      })
    }
  }

  if (event.type === 'payment_intent.succeeded') {
    const pi = event.data.object as Stripe.PaymentIntent
    const meta = pi.metadata
    const product = meta.product

    // ── Main audit purchase ──────────────────────────
    if (product === 'FA_Audit_v1') {
      const archetype = meta.archetype as string
      const archetypeTag = GHL_TAGS.archetypes[archetype as keyof typeof GHL_TAGS.archetypes] || ''
      const revenueTag = GHL_TAGS.revenue[meta.revenue as keyof typeof GHL_TAGS.revenue] || ''
      const bumpIncluded = meta.bumpIncluded === 'true'
      const orderTotal = pi.amount / 100

      // GHL — include full attribution
      await postToGHL({
        firstName: meta.firstName,
        email: meta.email,
        archetype,
        archetypeTag,
        q9WoundTag: meta.q9Tag,
        revenueTag,
        orderBump: bumpIncluded,
        oto1: false,
        oto2: false,
        oto3: false,
        purchaseAmount: orderTotal,
        source: meta.source,
        utm_source: meta.utm_source,
        utm_medium: meta.utm_medium,
        utm_campaign: meta.utm_campaign,
        utm_content: meta.utm_content,
        fbclid: meta.fbclid,
        gclid: meta.gclid,
        landingPage: meta.landingPage,
        tags: [
          GHL_TAGS.purchased,
          archetypeTag,
          revenueTag,
          meta.q9Tag,
          bumpIncluded ? GHL_TAGS.bumpYes : GHL_TAGS.bumpNo,
        ].filter(Boolean),
      })

      // Meta Conversions API — authoritative buyer Purchase event (non-blocking)
      sendMetaConversionsEvent({
        email: meta.email,
        value: orderTotal,
        eventName: 'Purchase',
        eventId: meta.checkoutEventId || undefined,
        fbclid: meta.fbclid || undefined,
        sourceUrl: `${process.env.NEXT_PUBLIC_SITE_URL || ''}/checkout`,
      }).catch(e => console.warn('[webhook] Meta Conversions API error:', e))

      // Send purchase confirmation email (non-blocking, auth-gated)
      const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || ''
      fetch(`${siteUrl}/api/email/send-purchase-confirmation`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${process.env.INTERNAL_API_KEY || ''}`,
        },
        body: JSON.stringify({
          firstName: meta.firstName,
          email: meta.email,
          archetype,
          orderTotal,
          bumpIncluded,
          oto1: false,
          oto2: false,
          oto3: false,
        }),
      }).catch(e => console.warn('[webhook] Email send failed:', e))

      // Whop — create audit access (awaited to prevent serverless termination)
      // NOTE: We return 200 to Stripe regardless — GHL/CAPI/email are already sent above
      // and would duplicate on retry. Whop failures are logged for manual resolution.
      if (WHOP_PRODUCTS.AUDIT) {
        const r = await createWhopMembership({
          email: meta.email,
          productId: WHOP_PRODUCTS.AUDIT,
          metadata: { archetype, firstName: meta.firstName, piId: pi.id },
        })
        if (!r.success) {
          console.error('[whop] CRITICAL: Audit membership failed — manual resolution needed:', r.error, { email: meta.email, piId: pi.id })
        }
      }

      // Whop — bump product if purchased
      if (meta.bumpIncluded === 'true' && WHOP_PRODUCTS.BUMP) {
        const r = await createWhopMembership({
          email: meta.email,
          productId: WHOP_PRODUCTS.BUMP,
          metadata: { firstName: meta.firstName },
        })
        if (!r.success) console.warn('[whop] Bump membership failed (non-critical):', r.error)
      }

      // NOTE: purchase token cookie is set CLIENT-SIDE after Stripe confirmation
      // (webhook is server-to-server — cookies() here would go to Stripe, not the buyer)
    }

    // ── OTO purchases (one-click charges) ──────────────
    // All OTO PIs inherit email + firstName + archetype from the original PI metadata
    // Helper to fire CAPI for upsells (non-blocking, same dedup pattern as main audit)
    const fireOtoCAPI = (email: string, value: number, contentName: string) => {
      if (!email) return
      sendMetaConversionsEvent({
        email,
        value,
        eventName: 'Purchase',
        sourceUrl: `${process.env.NEXT_PUBLIC_SITE_URL || ''}/oto`,
      }).catch(e => console.warn('[webhook] OTO Meta CAPI error:', e))
    }

    if (product === 'FA_Bloodwork_Decoder') {
      const email = meta.email || ''
      await postToGHL({
        email,
        firstName: meta.firstName || '',
        archetype: meta.archetype || '',
        purchaseAmount: pi.amount / 100,
        tags: [GHL_TAGS.oto1Yes],
        oto1: true,
      })
      fireOtoCAPI(email, pi.amount / 100, 'FA_Bloodwork_Decoder')
      if (WHOP_PRODUCTS.OTO1 && email) {
        const r = await createWhopMembership({ email, productId: WHOP_PRODUCTS.OTO1, metadata: { firstName: meta.firstName || '' } })
        if (!r.success) console.warn('[whop] OTO1 failed:', r.error)
      }
    }

    if (product === 'FA_Biological_OS') {
      const email = meta.email || ''
      await postToGHL({
        email,
        firstName: meta.firstName || '',
        archetype: meta.archetype || '',
        purchaseAmount: pi.amount / 100,
        tags: [GHL_TAGS.oto2Yes],
        oto2: true,
      })
      fireOtoCAPI(email, pi.amount / 100, 'FA_Biological_OS')
      if (WHOP_PRODUCTS.OTO2 && email) {
        const r = await createWhopMembership({ email, productId: WHOP_PRODUCTS.OTO2, metadata: { firstName: meta.firstName || '' } })
        if (!r.success) console.warn('[whop] OTO2 failed:', r.error)
      }
    }

    if (product === 'FA_Protocol_Vault') {
      const email = meta.email || ''
      await postToGHL({
        email,
        firstName: meta.firstName || '',
        archetype: meta.archetype || '',
        purchaseAmount: pi.amount / 100,
        tags: [GHL_TAGS.oto3Yes],
        oto3: true,
      })
      fireOtoCAPI(email, pi.amount / 100, 'FA_Protocol_Vault')
      if (WHOP_PRODUCTS.OTO3 && email) {
        const r = await createWhopMembership({ email, productId: WHOP_PRODUCTS.OTO3, metadata: { firstName: meta.firstName || '' } })
        if (!r.success) console.warn('[whop] OTO3 failed:', r.error)
      }
    }

    if (product === 'FA_Hormone_Foundation') {
      const email = meta.email || ''
      await postToGHL({
        email,
        firstName: meta.firstName || '',
        archetype: meta.archetype || '',
        purchaseAmount: pi.amount / 100,
        tags: [GHL_TAGS.downsellYes],
        downsell: true,
      })
      fireOtoCAPI(email, pi.amount / 100, 'FA_Hormone_Foundation')
      if (WHOP_PRODUCTS.DOWNSELL && email) {
        const r = await createWhopMembership({ email, productId: WHOP_PRODUCTS.DOWNSELL, metadata: { firstName: meta.firstName || '' } })
        if (!r.success) console.warn('[whop] Downsell failed:', r.error)
      }
    }
  }

  return NextResponse.json({ received: true })
}
