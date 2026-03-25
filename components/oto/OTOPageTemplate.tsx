'use client'

import { useState, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import GlassCard from '@/components/ui/GlassCard'
import RevealOnScroll from '@/components/ui/RevealOnScroll'
import { ROUTES, PRICES } from '@/lib/constants'
import { ARCHETYPE_OTO_HOOKS, type ArchetypeKey } from '@/lib/archetypes'
import OTOCountdown from '@/components/oto/OTOCountdown'
import SocialProofTicker from '@/components/ui/SocialProofTicker'
import { Spotlight } from '@/components/ui/spotlight'
import { pixelOTOView, pixelOTOAccept, pixelOTODecline } from '@/lib/pixel'
import { logStep } from '@/lib/analytics'

const ARCHETYPE_NAMES: Record<string, string> = {
  DD: 'Depleted Driver', FO: 'Foggy Operator',
  HHP: 'Hollow High Performer', TA: 'Toxic Accumulator', RO: 'Recovering Optimizer',
}

interface IncludedItem {
  icon?: 'gold' | 'cyan' | 'purple' | 'muted'
  title: string
  description: string
}

interface OTOProps {
  offerNumber: 1 | 2 | 3 | 'downsell'
  tag: string
  name: string
  sub: string
  price: number
  priceLabel: string
  pageHeadline: string
  copyParagraphs: string[]
  includedItems: IncludedItem[]
  psychNote: string
  acceptLabel: string
  declineLabel: string
  acceptRoute: string
  declineRoute: string
  productName: string
}

export default function OTOPageTemplate({
  offerNumber,
  tag,
  name,
  sub,
  price,
  priceLabel,
  pageHeadline,
  copyParagraphs,
  includedItems,
  psychNote,
  acceptLabel,
  declineLabel,
  acceptRoute,
  declineRoute,
  productName,
}: OTOProps) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [archetypeName, setArchetypeName] = useState('')
  const [archetypeHook, setArchetypeHook] = useState('')

  // Read archetype from session for personalization
  useEffect(() => {
    try {
      const session = JSON.parse(sessionStorage.getItem('fa_quiz_session') || '{}')
      if (session?.winner) {
        setArchetypeName(ARCHETYPE_NAMES[session.winner] || '')
        // Load archetype-specific OTO opening hook
        const key = session.winner as ArchetypeKey
        const hooks = ARCHETYPE_OTO_HOOKS[key]
        if (hooks) {
          const hookKey = offerNumber === 1 ? 'oto1' : offerNumber === 2 ? 'oto2' : offerNumber === 3 ? 'oto3' : null
          if (hookKey) setArchetypeHook(hooks[hookKey])
        }
      }
    } catch { /* ignore */ }
  }, [offerNumber])

  // Track OTO view on mount + prefetch next step
  useEffect(() => {
    const oNum = typeof offerNumber === 'number' ? offerNumber : 0
    const oPrice = price / 100
    pixelOTOView(oNum, oPrice)
    logStep(`oto${oNum}_view`, { offer: productName, price: oPrice })
    // Prefetch both accept and decline routes for instant navigation
    if (acceptRoute) router.prefetch(acceptRoute)
    if (declineRoute) router.prefetch(declineRoute)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const accentColor = offerNumber === 1 ? 'var(--cyan)' : offerNumber === 2 ? 'var(--purple)' : offerNumber === 3 ? 'var(--gold)' : 'var(--text-muted)'
  const tagClass = offerNumber === 1 ? 'tag-oto1' : offerNumber === 2 ? 'tag-oto2' : offerNumber === 3 ? 'tag-bump' : 'tag-down'
  const iconClass = offerNumber === 1 ? '' : offerNumber === 2 ? 'purple' : offerNumber === 3 ? 'gold' : 'muted'
  const accentProp: 'oto1' | 'oto2' | 'bump' | 'down' = offerNumber === 1 ? 'oto1' : offerNumber === 2 ? 'oto2' : offerNumber === 3 ? 'bump' : 'down'

  // Prevent double-click duplicate charges
  const charging = useRef(false)

  const handleAccept = async () => {
    if (charging.current) return
    charging.current = true
    setLoading(true)
    setError('')
    const piId = sessionStorage.getItem('fa_pi_id')

    if (!piId) {
      setError('Your session expired. Please refresh the page to continue.')
      setLoading(false)
      charging.current = false
      return
    }

    // 12-second timeout prevents stuck loading state if charge hangs
    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), 12000)

    try {
      const res = await fetch('/api/stripe/create-oto-charge', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ paymentIntentId: piId, amount: price, productName }),
        signal: controller.signal,
      })
      clearTimeout(timeoutId)
      const data = await res.json()

      if (data.success) {
        const key = offerNumber === 1 ? 'fa_oto1' : offerNumber === 2 ? 'fa_oto2' : offerNumber === 3 ? 'fa_oto3' : 'fa_downsell'
        sessionStorage.setItem(key, 'true')
        const oNum = typeof offerNumber === 'number' ? offerNumber : 0
        pixelOTOAccept(oNum, price / 100)
        logStep(`oto${oNum}_accept`, { offer: productName, price: price / 100 })
        router.push(acceptRoute)
      } else {
        setError('Payment failed. Please try again or skip this offer.')
        setLoading(false)
        charging.current = false
      }
    } catch (err: any) {
      clearTimeout(timeoutId)
      if (err?.name === 'AbortError') {
        setError('Request timed out. Please try again.')
      } else {
        setError('Network error. Please try again.')
      }
      setLoading(false)
      charging.current = false
    }
  }

  const handleDecline = () => {
    const oNum = typeof offerNumber === 'number' ? offerNumber : 0
    pixelOTODecline(oNum)
    logStep(`oto${oNum}_decline`, { offer: productName })

    // Smart downsell skip: if declining OTO3 but already bought OTO2 (Biological OS),
    // skip the downsell since it's a hormone-only subset of what they already own
    if (declineRoute === '/downsell' && sessionStorage.getItem('fa_oto2') === 'true') {
      router.push('/thank-you')
      return
    }

    router.push(declineRoute)
  }

  return (
    <div style={{ minHeight: '100vh', background: 'var(--base)', position: 'relative' }}>

      {/* Background glow */}
      <div style={{
        position: 'fixed',
        inset: 0,
        background: offerNumber === 1
          ? 'radial-gradient(ellipse 50% 40% at 50% 10%, rgba(0,200,255,0.04) 0%, transparent 60%)'
          : offerNumber === 2
          ? 'radial-gradient(ellipse 50% 40% at 50% 10%, rgba(155,89,255,0.05) 0%, transparent 60%)'
          : 'radial-gradient(ellipse 50% 40% at 50% 10%, rgba(59,130,246,0.03) 0%, transparent 60%)',
        pointerEvents: 'none',
      }} />

      {/* Header */}
      <header style={{
        padding: '12px 24px',
        borderBottom: '1px solid var(--border-glass)',
        background: 'rgba(0,0,0,0.92)',
        backdropFilter: 'blur(16px)',
        position: 'sticky',
        top: 0,
        zIndex: 50,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 16,
        flexWrap: 'wrap',
      }}>
        <div style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--gold)', letterSpacing: '0.18em', textTransform: 'uppercase', opacity: 0.9 }}>
          ⚡ Your order is processing. one-time offer below
        </div>
        <OTOCountdown />
      </header>

      <SocialProofTicker delay={22000} interval={30000} />

      {/* Archetype personalization bar */}
      {archetypeName && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          transition={{ duration: 0.4, delay: 0.3 }}
          style={{
            background: 'rgba(59,130,246,0.05)',
            borderBottom: '1px solid rgba(59,130,246,0.1)',
            padding: '10px 24px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 10,
          }}
        >
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: 9, color: 'rgba(59,130,246,0.85)', letterSpacing: '0.18em', textTransform: 'uppercase' }}>
            ◆
          </span>
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--gold-bright)', letterSpacing: '0.14em', textTransform: 'uppercase' }}>
            Optimized for your {archetypeName} profile
          </span>
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: 9, color: 'rgba(59,130,246,0.85)', letterSpacing: '0.18em', textTransform: 'uppercase' }}>
            ◆
          </span>
        </motion.div>
      )}

      <main style={{ maxWidth: 860, margin: '0 auto', padding: '48px 24px 120px' }}>

        {/* Offer card */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <GlassCard accent={accentProp} style={{ marginBottom: 40, position: 'relative', overflow: 'hidden' }}>
            <Spotlight size={340} color={offerNumber === 1 ? 'rgba(0,200,255,0.08)' : offerNumber === 2 ? 'rgba(155,89,255,0.08)' : 'rgba(59,130,246,0.08)'} />

            {/* Card header */}
            <div style={{
              padding: '28px 32px 24px',
              borderBottom: '1px solid var(--border-glass)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-start',
              flexWrap: 'wrap',
              gap: 20,
              background: 'rgba(20,40,65,0.4)',
            }}>
              <div style={{ flex: 1, minWidth: 0 }}>
                <span className={`offer-tag ${tagClass}`}>{tag}</span>
                <div style={{
                  fontFamily: 'var(--font-heading)',
                  fontSize: 'clamp(20px, 4vw, 28px)',
                  fontWeight: 600,
                  color: 'var(--text-primary)',
                  lineHeight: 1.2,
                  marginBottom: 10,
                  whiteSpace: 'pre-line',
                }}>
                  {name}
                </div>
                <div style={{ fontFamily: 'var(--font-body)', fontSize: 13, color: 'var(--text-muted)', lineHeight: 1.65, maxWidth: 480 }}>
                  {sub}
                </div>
              </div>
              <div style={{ textAlign: 'right', flexShrink: 0 }}>
                <div style={{
                  fontFamily: 'var(--font-heading)',
                  fontSize: 'clamp(36px, 8vw, 52px)',
                  fontWeight: 700,
                  color: accentColor,
                  lineHeight: 1,
                  textShadow: `0 0 30px ${accentColor}44`,
                }}>
                  {priceLabel}
                </div>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--text-faint)', letterSpacing: '0.1em', marginTop: 6 }}>
                  One time · This page only
                </div>
              </div>
            </div>

            {/* Card body */}
            <div style={{ padding: 32 }}>

              {/* What's inside */}
              <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: 14, fontWeight: 500, letterSpacing: '0.12em', color: accentColor, textTransform: 'uppercase', marginBottom: 14 }}>
                WHAT'S INSIDE
              </h3>
              <div className="included-grid">
                {includedItems.map((item, i) => (
                  <div key={i} className="item">
                    <span className={`item-icon ${item.icon || iconClass}`}>◆</span>
                    <div className="item-text">
                      <strong>{item.title}</strong>
                      {item.description}
                    </div>
                  </div>
                ))}
              </div>

              {/* Copy block */}
              <div className="copy-block" style={{ marginTop: 24 }}>
                <div className="copy-label">Garrison Voice</div>
                <h2 style={{
                  fontFamily: 'var(--font-heading)',
                  fontSize: 22,
                  fontWeight: 600,
                  color: 'var(--text-primary)',
                  marginBottom: 16,
                }}>
                  {pageHeadline}
                </h2>
                {/* Archetype-specific opening hook — personalized first impression */}
                {archetypeHook && (
                  <p style={{
                    fontFamily: 'var(--font-body)',
                    fontSize: 14,
                    lineHeight: 1.75,
                    color: accentColor,
                    marginBottom: 18,
                    padding: '14px 18px',
                    background: `${accentColor}08`,
                    border: `1px solid ${accentColor}20`,
                    borderRadius: 8,
                  }}>
                    <strong style={{ fontSize: 10, fontFamily: 'var(--font-mono)', letterSpacing: '0.12em', textTransform: 'uppercase', display: 'block', marginBottom: 8, opacity: 0.7 }}>
                      Based on your {archetypeName} profile:
                    </strong>
                    {archetypeHook}
                  </p>
                )}
                {copyParagraphs.map((p, i) => (
                  <p key={i} style={{
                    fontFamily: 'var(--font-body)',
                    fontSize: 14,
                    lineHeight: 1.75,
                    color: '#FFFFFF',
                    marginBottom: i < copyParagraphs.length - 1 ? 14 : 0,
                    fontStyle: i === copyParagraphs.length - 1 ? 'italic' : 'normal',
                  }}
                    dangerouslySetInnerHTML={{ __html: p }}
                  />
                ))}
              </div>
            </div>
          </GlassCard>
        </motion.div>

        {/* CTA Block */}
        <RevealOnScroll>
          <div style={{ textAlign: 'center' }}>
            {error && (
              <div style={{
                background: 'rgba(255,60,60,0.08)',
                border: '1px solid rgba(255,60,60,0.2)',
                borderRadius: 8,
                padding: '12px 20px',
                fontFamily: 'var(--font-body)',
                fontSize: 13,
                color: '#FF7070',
                marginBottom: 20,
              }}>
                {error}
              </div>
            )}

            <motion.button
              onClick={handleAccept}
              disabled={loading}
              className="btn-gold btn-gold-xl"
              style={{ width: '100%', maxWidth: 520, justifyContent: 'center', marginBottom: 16 }}
              whileTap={{ scale: 0.98 }}
            >
              {loading ? 'Processing...' : acceptLabel}
            </motion.button>

            <div style={{ marginTop: 20, display: 'flex', flexDirection: 'column', gap: 6, alignItems: 'center' }}>
              <p style={{
                fontFamily: 'var(--font-mono)',
                fontSize: 10,
                color: 'var(--text-faint)',
                letterSpacing: '0.1em',
              }}>
                🔒 One-click charge · No new card entry required
              </p>
              <p style={{
                fontFamily: 'var(--font-mono)',
                fontSize: 10,
                color: 'var(--text-faint)',
                letterSpacing: '0.1em',
              }}>
                This offer is only available on this page · Will not be offered again
              </p>
            </div>

            {/* Guarantee badge */}
            <div style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 10,
              marginTop: 20,
              background: 'rgba(59,130,246,0.05)',
              border: '1px solid rgba(59,130,246,0.12)',
              borderRadius: 8,
              padding: '10px 18px',
            }}>
              <span style={{ fontSize: 18 }}>🛡️</span>
              <span style={{
                fontFamily: 'var(--font-mono)',
                fontSize: 10,
                color: 'var(--gold)',
                letterSpacing: '0.12em',
                textTransform: 'uppercase',
              }}>
                30-Day Money-Back Guarantee. No Questions
              </span>
            </div>

            {/* Decline link */}
            <div style={{ marginTop: 28, borderTop: '1px solid var(--border-glass)', paddingTop: 20 }}>
              <button onClick={handleDecline} className="btn-ghost" style={{ display: 'block', margin: '0 auto', textAlign: 'center', marginBottom: 12 }}>
                {declineLabel}
              </button>
              <p style={{
                fontFamily: 'var(--font-mono)',
                fontSize: 9,
                color: 'rgba(255,255,255,0.5)',
                letterSpacing: '0.1em',
                textAlign: 'center',
                maxWidth: 380,
                margin: '0 auto',
                lineHeight: 1.6,
              }}>
                By declining you acknowledge this offer will not be available again at this price.
              </p>
            </div>
          </div>
        </RevealOnScroll>
      </main>
    </div>
  )
}
