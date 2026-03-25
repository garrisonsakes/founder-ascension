'use client'

import { useEffect } from 'react'
import { generateEventId } from '@/lib/pixel'

/**
 * Handles Stripe 3DS redirect returns.
 *
 * When a card requires 3D Secure, Stripe redirects the browser away and back to
 * return_url (/oto/1?payment_intent=pi_xxx&redirect_status=succeeded).
 * That navigation clears sessionStorage, breaking:
 *   - fa_pi_id       → OTO one-click charges
 *   - fa_purchase_event_id → pixelPurchaseVerified dedup
 *   - fa_bump        → thank-you revenue calculation
 *
 * This component runs on /oto/1 mount, detects the redirect params,
 * restores the three keys from PI metadata, then cleans the URL.
 */
export default function StripeReturnHandler() {
  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const paymentIntentId = params.get('payment_intent')
    const redirectStatus = params.get('redirect_status')

    if (!paymentIntentId) return

    // Handle 3DS failure — redirect back to checkout with error
    if (redirectStatus === 'failed') {
      window.history.replaceState({}, '', window.location.pathname)
      window.location.href = '/checkout?error=payment_failed'
      return
    }

    if (redirectStatus !== 'succeeded') return

    // Restore pi_id immediately. needed for OTO charge even before metadata fetch
    sessionStorage.setItem('fa_pi_id', paymentIntentId)

    // Restore purchase token cookie. 3DS redirect clears it
    document.cookie = `fa_purchase_token=${paymentIntentId}; path=/; max-age=${60 * 60 * 24 * 7}; samesite=lax${window.location.protocol === 'https:' ? '; secure' : ''}`

    // Generate purchase event ID if not already set (pixel deduplication)
    if (!sessionStorage.getItem('fa_purchase_event_id')) {
      sessionStorage.setItem('fa_purchase_event_id', generateEventId())
    }

    // Clean URL immediately. prevents re-run on back navigation
    window.history.replaceState({}, '', window.location.pathname)

    // Fetch PI metadata server-side to restore bump flag + checkout event ID
    fetch('/api/stripe/get-pi-meta', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ paymentIntentId }),
    })
      .then(r => r.json())
      .then(data => {
        if (data.bumpIncluded) {
          sessionStorage.setItem('fa_bump', 'true')
        }
        // Restore checkout event ID for Conversions API dedup if it was lost
        if (data.checkoutEventId && !sessionStorage.getItem('fa_checkout_event_id')) {
          sessionStorage.setItem('fa_checkout_event_id', data.checkoutEventId)
        }
      })
      .catch(e => console.warn('[StripeReturnHandler] Meta fetch failed:', e))
  }, [])

  return null
}
