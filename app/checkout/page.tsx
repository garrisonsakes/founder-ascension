'use client'

import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { loadSession } from '@/lib/scoring'
import { PRICES, OFFER_COPY, ROUTES, SOCIAL_PROOF } from '@/lib/constants'
import { useRouter } from 'next/navigation'
import CheckoutForm from '@/components/checkout/CheckoutForm'
import CheckoutExitIntent from '@/components/checkout/CheckoutExitIntent'
import GlassCard from '@/components/ui/GlassCard'
import { pixelInitiateCheckout } from '@/lib/pixel'
import { captureAttribution, logStep } from '@/lib/analytics'
import SocialProofTicker from '@/components/ui/SocialProofTicker'

const ARCHETYPE_NAMES: Record<string, string> = {
  DD: 'Depleted Driver', FO: 'Foggy Operator',
  HHP: 'Hollow High Performer', TA: 'Toxic Accumulator', RO: 'Recovering Optimizer',
}

export default function CheckoutPage() {
  const router = useRouter()
  const [firstName, setFirstName] = useState('')
  const [email, setEmail] = useState('')
  const [bumpChecked, setBumpChecked] = useState(true)
  const [revenue, setRevenue] = useState('')
  const [challenge, setChallenge] = useState('')
  const [source, setSource] = useState('')
  const [archetypeName, setArchetypeName] = useState('')

  useEffect(() => {
    const session = loadSession()
    if (session) {
      setFirstName(session.firstName || '')
      setEmail(session.email || '')
      if (session.winner) setArchetypeName(ARCHETYPE_NAMES[session.winner] || '')
    }
    window.scrollTo(0, 0)
    captureAttribution()
    pixelInitiateCheckout(17)
    logStep('checkout_view')
    // Prefetch OTO1 so it loads instantly after payment
    router.prefetch(ROUTES.OTO1)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const total = bumpChecked
    ? PRICES.AUDIT.amount + PRICES.BUMP.amount
    : PRICES.AUDIT.amount

  return (
    <div style={{ minHeight: '100vh', background: 'var(--base)', position: 'relative' }}>
      <CheckoutExitIntent />
      <SocialProofTicker delay={20000} interval={28000} position="bottom-left" />

      {/* Header */}
      <header style={{
        padding: '20px 24px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        borderBottom: '1px solid var(--border-glass)',
        background: 'rgba(0,0,0,0.9)',
        backdropFilter: 'blur(12px)',
        position: 'sticky',
        top: 0,
        zIndex: 50,
      }}>
        <img src="/fa-logo.jpg" alt="Founder Ascension" style={{ height: 32, width: 'auto', objectFit: 'contain', mixBlendMode: 'lighten' }} />
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ fontSize: 10 }}>🔒</span>
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--text-faint)', letterSpacing: '0.12em', textTransform: 'uppercase' }}>
            Secure Checkout
          </span>
        </div>
      </header>

      <motion.main
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: 'easeOut' }}
        style={{ maxWidth: 900, margin: '0 auto', padding: '48px 24px 120px' }}
      >
        {/* Page headline */}
        <div style={{ marginBottom: 48, textAlign: 'center' }}>
          <h1 style={{
            fontFamily: 'var(--font-heading)',
            fontSize: 'clamp(28px, 5vw, 44px)',
            fontWeight: 600,
            color: 'var(--text-primary)',
            lineHeight: 1.2,
          }}>
            {archetypeName
              ? <>You're one step from your <span style={{ color: 'var(--gold)' }}>{archetypeName}</span> biological breakdown.</>
              : "You're one step from your biological performance breakdown."
            }
          </h1>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, marginTop: 16 }}>
            <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#4ADE80', boxShadow: '0 0 8px #4ADE80' }} />
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--text-faint)', letterSpacing: '0.12em', textTransform: 'uppercase' }}>
              {SOCIAL_PROOF.founderCount} founders have completed this audit
            </span>
          </div>
        </div>

        <div className="checkout-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 32, alignItems: 'start' }}>

          {/* ── LEFT: Order Summary ── */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>

            <GlassCard className="card-bump" style={{ padding: '24px 28px' }}>
              <div className="section-label" style={{ marginBottom: 16 }}>Your Order</div>

              {/* Base product */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', paddingBottom: 16, borderBottom: '1px solid var(--border-glass)', marginBottom: 16 }}>
                <div>
                  <div style={{ fontFamily: 'var(--font-body)', fontSize: 14, fontWeight: 500, color: 'var(--text-primary)', marginBottom: 6 }}>
                    Founder Biological Audit
                  </div>
                  {['5-Min Archetype Assessment', 'Biological Performance Profile', 'Pattern Identification Report', 'Priority Bottleneck Analysis'].map((item, i) => (
                    <div key={i} style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--text-muted)', letterSpacing: '0.05em', marginBottom: 3 }}>
                      ✓ {item}
                    </div>
                  ))}
                </div>
                <div style={{ fontFamily: 'var(--font-heading)', fontSize: 24, fontWeight: 700, color: 'var(--gold)', flexShrink: 0, marginLeft: 16 }}>
                  $17
                </div>
              </div>

              {/* Order bump */}
              <label style={{
                display: 'flex',
                gap: 14,
                cursor: 'pointer',
                background: bumpChecked ? 'var(--gold-dim)' : 'rgba(59,130,246,0.02)',
                border: `1px solid ${bumpChecked ? 'rgba(59,130,246,0.3)' : 'var(--border-glass)'}`,
                borderRadius: 8,
                padding: '16px 18px',
                transition: 'all 0.2s',
              }}>
                <input
                  type="checkbox"
                  checked={bumpChecked}
                  onChange={e => setBumpChecked(e.target.checked)}
                  style={{ accentColor: 'var(--gold)', width: 16, height: 16, flexShrink: 0, marginTop: 2 }}
                />
                <div>
                  <div style={{ fontFamily: 'var(--font-body)', fontSize: 13, fontWeight: 600, color: 'var(--gold)', marginBottom: 4 }}>
                    ☑ Add The Founder Performance Stack Guide. $47
                  </div>
                  <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9, color: 'var(--gold)', letterSpacing: '0.12em', textTransform: 'uppercase', marginBottom: 8, opacity: 0.7 }}>
                    {OFFER_COPY.BUMP.socialProof}
                  </div>
                  <div style={{ fontFamily: 'var(--font-body)', fontSize: 12, color: 'var(--text-muted)', lineHeight: 1.6 }}>
                    {OFFER_COPY.BUMP.description}
                  </div>
                </div>
              </label>

              {/* Total */}
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginTop: 20,
                paddingTop: 16,
                borderTop: '1px solid var(--border-glass)',
              }}>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--text-muted)', letterSpacing: '0.12em', textTransform: 'uppercase' }}>
                  Total today
                </span>
                <span style={{ fontFamily: 'var(--font-heading)', fontSize: 28, fontWeight: 700, color: 'var(--gold)' }}>
                  ${total / 100}
                </span>
              </div>
            </GlassCard>

            {/* Profile fields removed — collected post-purchase to reduce checkout friction */}

            {/* Guarantee */}
            <div style={{
              background: 'var(--glass2)',
              border: '1px solid var(--border-glass)',
              borderRadius: 8,
              padding: '16px 20px',
              display: 'flex',
              gap: 14,
              alignItems: 'flex-start',
            }}>
              <span style={{ fontSize: 24, flexShrink: 0 }}>🛡️</span>
              <div>
                <div style={{ fontFamily: 'var(--font-body)', fontSize: 13, fontWeight: 500, color: 'var(--text-primary)', marginBottom: 4 }}>30-Day Money-Back Guarantee</div>
                <div style={{ fontFamily: 'var(--font-body)', fontSize: 12, color: 'var(--text-muted)', lineHeight: 1.6 }}>
                  If the audit doesn't surface at least one measurable biological bottleneck, we'll refund every dollar.
                </div>
              </div>
            </div>
          </div>

          {/* ── RIGHT: Stripe Payment Form ── */}
          <div>
            <CheckoutForm
              firstName={firstName}
              email={email}
              bumpChecked={bumpChecked}
              revenue={revenue}
              challenge={challenge}
              source={source}
              totalAmount={total}
            />
          </div>
        </div>

        {/* Trust strip */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 32,
          marginTop: 48,
          flexWrap: 'wrap',
        }}>
          {['🔒 256-bit SSL', '⚡ Instant Access', '🛡️ 30-Day Guarantee', '💳 Stripe Secure'].map(item => (
            <div key={item} style={{
              fontFamily: 'var(--font-mono)',
              fontSize: 10,
              color: 'var(--text-faint)',
              letterSpacing: '0.1em',
              textTransform: 'uppercase',
            }}>
              {item}
            </div>
          ))}
        </div>

        {/* FAQ / Objection Handling */}
        <div style={{ marginTop: 72 }}>
          <div className="section-label" style={{ marginBottom: 20 }}>Questions Before You Buy</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            {[
              {
                q: 'What exactly do I get?',
                a: 'Your archetype classification, the primary biological mechanism driving your symptom pattern, a score across 8 performance markers, and a free 20-minute interpretation call to review it all with Garrison personally.',
              },
              {
                q: 'Is the $47 stack guide worth it?',
                a: '82% of founders who complete the audit add it. It maps the exact protocol sequence for your archetype — not generic supplements, but the specific intervention stack ordered by biological ROI for your pattern.',
              },
              {
                q: 'What if I\'m not satisfied?',
                a: '30-day full refund. If the audit doesn\'t surface at least one measurable biological bottleneck you can act on, reply to your receipt and we\'ll refund every dollar. No questions.',
              },
              {
                q: 'Is this a subscription?',
                a: 'No. One-time charge. The audit is yours permanently. The interpretation call is a one-time session included in the price.',
              },
            ].map(({ q, a }, i) => (
              <details key={i} style={{
                background: 'var(--glass2)',
                border: '1px solid var(--border-glass)',
                borderRadius: 10,
                overflow: 'hidden',
                marginBottom: 2,
              }}>
                <summary style={{
                  padding: '16px 20px',
                  fontFamily: 'var(--font-body)',
                  fontSize: 14,
                  fontWeight: 500,
                  color: 'var(--text-primary)',
                  cursor: 'pointer',
                  listStyle: 'none',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 16,
                  userSelect: 'none',
                }}>
                  {q}
                  <span style={{ color: 'var(--gold)', fontSize: 16, flexShrink: 0, fontFamily: 'monospace' }}>+</span>
                </summary>
                <div style={{
                  padding: '16px 20px',
                  fontFamily: 'var(--font-body)',
                  fontSize: 13,
                  color: 'var(--text-muted)',
                  lineHeight: 1.75,
                  borderTop: '1px solid var(--border-glass)',
                }}>
                  {a}
                </div>
              </details>
            ))}
          </div>
        </div>
      </motion.main>

      {/* Mobile responsive */}
      <style>{`
        @media (max-width: 640px) {
          .checkout-grid { grid-template-columns: 1fr !important; }
          .checkout-mobile-bar { display: flex !important; }
        }
      `}</style>

      {/* Mobile sticky checkout CTA. shows at bottom for easy access */}
      <div style={{
        position: 'fixed',
        bottom: 0, left: 0, right: 0,
        padding: '10px 16px calc(10px + env(safe-area-inset-bottom, 0px))',
        background: 'linear-gradient(to top, rgba(0,0,0,0.98) 0%, rgba(0,0,0,0.9) 100%)',
        borderTop: '1px solid rgba(59,130,246,0.12)',
        backdropFilter: 'blur(16px)',
        zIndex: 90,
        display: 'none',
      }} className="checkout-mobile-bar">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
          <div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9, color: 'var(--text-faint)', letterSpacing: '0.12em', textTransform: 'uppercase', marginBottom: 2 }}>
              Total today
            </div>
            <div style={{ fontFamily: 'var(--font-heading)', fontSize: 22, fontWeight: 700, color: 'var(--gold)' }}>
              ${total / 100}
            </div>
          </div>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--text-faint)', letterSpacing: '0.1em', textTransform: 'uppercase', textAlign: 'center', flex: 1 }}>
            🔒 Secure · 30-Day Guarantee
          </div>
        </div>
        <style>{`
          @media (max-width: 640px) {
            .checkout-mobile-bar { display: block !important; }
          }
        `}</style>
      </div>
    </div>
  )
}

const selectStyle: React.CSSProperties = {
  width: '100%',
  background: 'rgba(20,40,65,0.5)',
  border: '1px solid var(--border-glass)',
  borderRadius: 8,
  padding: '12px 16px',
  color: 'var(--text-body)',
  fontFamily: 'var(--font-body)',
  fontSize: 16,  // 16px min prevents iOS auto-zoom
  outline: 'none',
  appearance: 'none',
}
