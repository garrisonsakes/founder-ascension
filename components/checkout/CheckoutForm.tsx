'use client'

import { useState, useEffect, useRef } from 'react'
import { loadStripe } from '@stripe/stripe-js'
import {
  Elements,
  PaymentElement,
  ExpressCheckoutElement,
  useStripe,
  useElements,
} from '@stripe/react-stripe-js'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { loadSession, saveSession } from '@/lib/scoring'
import { ROUTES } from '@/lib/constants'
import { generateEventId } from '@/lib/pixel'
import { getAttributionPayload } from '@/lib/analytics'

const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY || '')

interface FormProps {
  firstName: string
  email: string
  bumpChecked: boolean
  revenue: string
  challenge: string
  source: string
  totalAmount: number
}

function StripePaymentForm({
  firstName,
  email,
  bumpChecked,
  revenue,
  challenge,
  source,
  totalAmount,
  piId,
}: FormProps & { piId: string }) {
  const stripe = useStripe()
  const elements = useElements()
  const router = useRouter()
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const prevAmount = useRef(totalAmount)

  // When bump is toggled, update the existing PI amount (debounced to prevent race conditions)
  const updateTimer = useRef<ReturnType<typeof setTimeout>| null>(null)
  useEffect(() => {
    if (!piId || totalAmount === prevAmount.current) return
    prevAmount.current = totalAmount

    // Cancel any in-flight update. only the latest toggle matters
    if (updateTimer.current) clearTimeout(updateTimer.current)
    updateTimer.current = setTimeout(() => {
      fetch('/api/stripe/update-payment-intent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ paymentIntentId: piId, amount: totalAmount, bumpIncluded: bumpChecked }),
      }).catch(e => console.error('[checkout] PI update failed:', e))
    }, 300)

    return () => { if (updateTimer.current) clearTimeout(updateTimer.current) }
  }, [totalAmount, bumpChecked, piId])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!stripe || !elements) return
    setLoading(true)
    setError('')

    const { error: confirmError, paymentIntent } = await stripe.confirmPayment({
      elements,
      confirmParams: {
        return_url: `${window.location.origin}${ROUTES.OTO1}`,
        payment_method_data: {
          billing_details: { name: firstName, email },
        },
      },
      redirect: 'if_required',
    })

    if (confirmError) {
      setError(confirmError.message || 'Payment failed. Please check your card details and try again.')
      setLoading(false)
      return
    }

    if (paymentIntent?.status === 'succeeded') {
      const session = loadSession()
      saveSession({ ...session, orderBump: bumpChecked, revenue, challenge, source } as any)

      // Set purchase event ID for client-side pixel deduplication against Conversions API
      const purchaseEventId = generateEventId()
      sessionStorage.setItem('fa_purchase_event_id', purchaseEventId)
      sessionStorage.setItem('fa_pi_id', paymentIntent.id)

      // Set bump flag for revenue calculation on thank-you page
      if (bumpChecked) sessionStorage.setItem('fa_bump', 'true')

      // Set purchase token cookie. gates access to /oto, /downsell, /thank-you, /booking-confirmed
      // (webhook is server-to-server so cannot set browser cookies)
      document.cookie = `fa_purchase_token=${paymentIntent.id}; path=/; max-age=${60 * 60 * 24 * 7}; samesite=lax${window.location.protocol === 'https:' ? '; secure' : ''}`

      router.push(ROUTES.OTO1)
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      {/* Express Checkout (Apple Pay, Google Pay, Link) — renders only when wallet is available */}
      <div style={{ marginBottom: 16 }}>
        <ExpressCheckoutElement
          onConfirm={async () => {
            if (!stripe || !elements) return
            const { error: confirmError, paymentIntent } = await stripe.confirmPayment({
              elements,
              confirmParams: {
                return_url: `${window.location.origin}${ROUTES.OTO1}`,
                payment_method_data: {
                  billing_details: { name: firstName, email },
                },
              },
              redirect: 'if_required',
            })
            if (confirmError) {
              setError(confirmError.message || 'Payment failed.')
              return
            }
            if (paymentIntent?.status === 'succeeded') {
              // Same post-success logic as handleSubmit
              const session = loadSession()
              saveSession({ ...session, orderBump: bumpChecked, revenue, challenge, source } as any)
              const purchaseEventId = generateEventId()
              sessionStorage.setItem('fa_purchase_event_id', purchaseEventId)
              sessionStorage.setItem('fa_pi_id', paymentIntent.id)
              if (bumpChecked) sessionStorage.setItem('fa_bump', 'true')
              document.cookie = `fa_purchase_token=${paymentIntent.id}; path=/; max-age=${60 * 60 * 24 * 7}; samesite=lax${window.location.protocol === 'https:' ? '; secure' : ''}`
              router.push(ROUTES.OTO1)
            }
            // If redirect was required, Stripe handles navigation via return_url
          }}
          options={{
            buttonType: { applePay: 'buy', googlePay: 'buy' },
          }}
        />
      </div>

      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: 12,
        marginBottom: 16,
      }}>
        <div style={{ flex: 1, height: 1, background: 'var(--border-glass)' }} />
        <span style={{ fontFamily: 'var(--font-mono)', fontSize: 9, color: 'var(--text-faint)', letterSpacing: '0.12em', textTransform: 'uppercase' }}>
          Or pay with card
        </span>
        <div style={{ flex: 1, height: 1, background: 'var(--border-glass)' }} />
      </div>

      <div style={{
        background: 'rgba(15,30,50,0.6)',
        border: '1px solid var(--border-glass)',
        borderRadius: 12,
        padding: '24px',
        marginBottom: 20,
      }}>
        <div style={{
          fontFamily: 'var(--font-mono)',
          fontSize: 9,
          letterSpacing: '0.22em',
          color: 'var(--text-faint)',
          textTransform: 'uppercase',
          marginBottom: 16,
        }}>
          SECURE PAYMENT
        </div>
        <PaymentElement
          options={{
            layout: 'tabs',
            defaultValues: {
              billingDetails: { name: firstName, email },
            },
          }}
        />
      </div>

      {error && (
        <div style={{
          background: 'rgba(255,60,60,0.08)',
          border: '1px solid rgba(255,60,60,0.2)',
          borderRadius: 8,
          padding: '12px 16px',
          fontFamily: 'var(--font-body)',
          fontSize: 13,
          color: '#FF7070',
          marginBottom: 16,
        }}>
          {error}
        </div>
      )}

      <motion.button
        type="submit"
        disabled={loading || !stripe}
        className="btn-gold btn-gold-lg"
        style={{ width: '100%', justifyContent: 'center', marginBottom: 12 }}
        whileTap={{ scale: 0.98 }}
      >
        {loading ? (
          <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Spinner /> Processing your order...
          </span>
        ) : (
          `Unlock My Biological Profile. $${(totalAmount / 100).toFixed(0)}`
        )}
      </motion.button>

      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 16,
        flexWrap: 'wrap',
      }}>
        {['🔒 Stripe Secure', '⚡ Instant Access', '↩ 30-Day Guarantee'].map(item => (
          <span key={item} style={{
            fontFamily: 'var(--font-mono)',
            fontSize: 9,
            color: 'var(--text-faint)',
            letterSpacing: '0.12em',
            textTransform: 'uppercase',
          }}>
            {item}
          </span>
        ))}
      </div>
    </form>
  )
}

export default function CheckoutForm(props: FormProps) {
  const [clientSecret, setClientSecret] = useState<string| null>(null)
  const [piId, setPiId] = useState<string>('')
  const [error, setError] = useState('')
  const initialized = useRef(false)

  // Create PI exactly once. on mount with initial data
  useEffect(() => {
    if (initialized.current) return
    initialized.current = true

    const session = loadSession()
    const attribution = getAttributionPayload()
    const existingEventId = sessionStorage.getItem('fa_checkout_event_id')
    const checkoutEventId = existingEventId || generateEventId()
    if (!existingEventId) sessionStorage.setItem('fa_checkout_event_id', checkoutEventId)

    fetch('/api/stripe/create-payment-intent', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        amount: props.totalAmount,
        bumpIncluded: props.bumpChecked,
        firstName: props.firstName,
        email: props.email,
        archetype: session?.winner || '',
        q9Tag: session?.q9Tag || '',
        revenue: props.revenue,
        source: props.source,
        // Full attribution for GHL + Conversions API dedup
        ...attribution,
        checkoutEventId,
      }),
    })
      .then(r => r.json())
      .then(data => {
        if (data.clientSecret) {
          setClientSecret(data.clientSecret)
          setPiId(data.paymentIntentId)
          sessionStorage.setItem('fa_pi_id', data.paymentIntentId)
        } else {
          setError('Could not initialize checkout. Please refresh and try again.')
        }
      })
      .catch(() => setError('Network error. Please check your connection and try again.'))
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  if (error) {
    return (
      <div style={{
        background: 'rgba(255,60,60,0.08)',
        border: '1px solid rgba(255,60,60,0.2)',
        borderRadius: 10,
        padding: '24px',
        fontFamily: 'var(--font-body)',
        fontSize: 14,
        color: '#FF7070',
      }}>
        {error}
      </div>
    )
  }

  if (!clientSecret) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '56px 24px' }}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 }}>
          <Spinner size={32} />
          <span style={{
            fontFamily: 'var(--font-mono)',
            fontSize: 10,
            color: 'var(--text-faint)',
            letterSpacing: '0.15em',
            textTransform: 'uppercase',
          }}>
            Securing your checkout...
          </span>
        </div>
      </div>
    )
  }

  return (
    <Elements
      stripe={stripePromise}
      options={{
        clientSecret,
        appearance: {
          theme: 'night',
          variables: {
            colorPrimary: '#3B82F6',
            colorBackground: '#0f172a',
            colorText: '#FFFFFF',
            colorTextSecondary: '#D4D4D8',
            colorTextPlaceholder: '#6B7280',
            colorDanger: '#EF4444',
            colorSuccess: '#22C55E',
            fontFamily: '"Inter", system-ui, sans-serif',
            borderRadius: '8px',
            spacingUnit: '4px',
          },
          rules: {
            '.Input': {
              border: '1px solid rgba(0,200,255,0.1)',
              backgroundColor: 'rgba(15,30,50,0.8)',
            },
            '.Input:focus': {
              border: '1px solid rgba(59,130,246,0.4)',
              boxShadow: '0 0 0 3px rgba(59,130,246,0.1)',
            },
          },
        },
      }}
    >
      <StripePaymentForm {...props} piId={piId} />
    </Elements>
  )
}

function Spinner({ size = 16 }: { size?: number }) {
  return (
    <motion.div
      animate={{ rotate: 360 }}
      transition={{ duration: 0.9, repeat: Infinity, ease: 'linear' }}
      style={{
        width: size, height: size,
        borderRadius: '50%',
        border: `${size > 20 ? 3 : 2}px solid rgba(59,130,246,0.25)`,
        borderTopColor: 'var(--gold)',
        flexShrink: 0,
      }}
    />
  )
}
