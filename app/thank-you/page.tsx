'use client'

import { useEffect, useState, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { loadSession } from '@/lib/scoring'
import { ARCHETYPES } from '@/lib/archetypes'
import GlassCard from '@/components/ui/GlassCard'
import RevealOnScroll from '@/components/ui/RevealOnScroll'
import { pixelCalendarView, pixelCallBooked, pixelPurchaseVerified } from '@/lib/pixel'
import { captureAttribution, logStep } from '@/lib/analytics'
import { PRICES } from '@/lib/constants'
import NativeVideo from '@/components/ui/NativeVideo'
import TestimonialSlider from '@/components/ui/TestimonialSlider'

const ASPIRATION_ROWS = [
  { deficit: 'Decisions require process and depletion', capacity: 'Decisions arrive from clarity. fast, certain' },
  { deficit: '2pm wall forces caffeine or willpower', capacity: 'Sustained output without chemical scaffolding' },
  { deficit: 'Drive is inconsistent and requires effort to access', capacity: 'Drive is biological. automatic and available' },
  { deficit: 'Body composition shifts despite real effort', capacity: 'Physiology responds to input as designed' },
  { deficit: 'Recovery incomplete. never fully rested', capacity: 'Sleep is restorative. Recovery is rapid.' },
  { deficit: 'Something is off and no one can identify it', capacity: 'Pattern identified, mapped, and correctable' },
]

const CALL_PROOF_ITEMS = [
  { icon: '✓', text: 'Free 20-minute private session — included with your audit' },
  { icon: '✓', text: 'Garrison personally walks through your archetype pattern and markers' },
  { icon: '✓', text: 'You leave with 2-3 specific biological interventions tailored to your profile' },
  { icon: '✓', text: 'Zero pitch — your results are the entire agenda' },
  { icon: '✓', text: 'Founders who book within 48 hours get priority scheduling' },
]

export default function ThankYouPage() {
  const [firstName, setFirstName] = useState('Founder')
  const [archetypeName, setArchetypeName] = useState('')
  const [archetypeKey, setArchetypeKey] = useState('')
  const [calendarVisible, setCalendarVisible] = useState(false)
  const calendarRef = useRef<HTMLDivElement>(null)
  const calendarTracked = useRef(false)

  useEffect(() => {
    captureAttribution()
    window.scrollTo(0, 0)

    const session = loadSession()
    if (session) {
      setFirstName(session.firstName || 'Founder')
      if (session.winner) {
        setArchetypeName(ARCHETYPES[session.winner]?.name || '')
        setArchetypeKey(session.winner)
      }
    }

    // Pixel. use purchase value from sessionStorage if available
    const totalSpend = (() => {
      let t = PRICES.AUDIT.amount / 100
      if (sessionStorage.getItem('fa_bump')) t += PRICES.BUMP.amount / 100
      if (sessionStorage.getItem('fa_oto1') === 'true') t += PRICES.OTO1.amount / 100
      if (sessionStorage.getItem('fa_oto2') === 'true') t += PRICES.OTO2.amount / 100
      if (sessionStorage.getItem('fa_oto3') === 'true') t += PRICES.OTO3.amount / 100
      if (sessionStorage.getItem('fa_downsell') === 'true') t += PRICES.DOWNSELL.amount / 100
      return t
    })()

    // Only fires if fa_purchase_event_id set by webhook confirmation
    pixelPurchaseVerified(totalSpend)
    logStep('thank_you_view', { archetypeKey: session?.winner || '', totalSpend })
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Track calendar view when it enters viewport
  useEffect(() => {
    if (!calendarRef.current) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !calendarTracked.current) {
          calendarTracked.current = true
          setCalendarVisible(true)
          pixelCalendarView()
          logStep('calendar_view')
        }
      },
      { threshold: 0.3 }
    )
    observer.observe(calendarRef.current)
    return () => observer.disconnect()
  }, [])

  const calendarUrl = process.env.NEXT_PUBLIC_GHL_CALENDAR_URL

  // Listen for GHL postMessage booking confirmation
  useEffect(() => {
    const ghlOrigin = calendarUrl ? new URL(calendarUrl).origin : ''
    const handleMessage = (e: MessageEvent) => {
      // Only accept messages from the GHL calendar iframe origin
      if (ghlOrigin && e.origin !== ghlOrigin) return

      if (e.data && typeof e.data === 'object' && (e.data.type === 'booking_confirmed' || e.data.event === 'booking')) {
        pixelCallBooked()
        logStep('call_booked', { archetype: archetypeKey })
        window.location.href = '/booking-confirmed'
      }
    }
    window.addEventListener('message', handleMessage)
    return () => window.removeEventListener('message', handleMessage)
  }, [archetypeKey, calendarUrl])

  return (
    <div style={{ minHeight: '100vh', background: 'var(--base)', position: 'relative' }}>

      {/* Background */}
      <div style={{
        position: 'fixed',
        inset: 0,
        background: `
          radial-gradient(ellipse 60% 40% at 50% 0%, rgba(59,130,246,0.06) 0%, transparent 60%),
          radial-gradient(ellipse 40% 30% at 80% 80%, rgba(0,200,255,0.03) 0%, transparent 60%)
        `,
        pointerEvents: 'none',
      }} />

      {/* Header */}
      <header style={{
        padding: '20px 24px',
        display: 'flex',
        justifyContent: 'center',
        borderBottom: '1px solid var(--border-glass)',
        background: 'rgba(0,0,0,0.9)',
        backdropFilter: 'blur(12px)',
        position: 'sticky',
        top: 0,
        zIndex: 50,
      }}>
        <img src="/fa-logo.jpg" alt="Founder Ascension" style={{ height: 32, width: 'auto', objectFit: 'contain', mixBlendMode: 'lighten' }} />
      </header>

      <main style={{ maxWidth: 800, margin: '0 auto', padding: '64px 24px 120px' }}>

        {/* ── CONFIRMATION HERO ── */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          style={{ textAlign: 'center', marginBottom: 64 }}
        >
          {/* Animated check orb */}
          <div style={{ position: 'relative', width: 72, height: 72, margin: '0 auto 28px' }}>
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 4, repeat: Infinity, ease: 'linear' }}
              style={{
                position: 'absolute', inset: 0, borderRadius: '50%',
                border: '1px solid rgba(59,130,246,0.2)', borderTopColor: 'var(--gold)',
              }}
            />
            <motion.div
              animate={{ scale: [1, 1.08, 1] }}
              transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
              style={{
                position: 'absolute', inset: 12, borderRadius: '50%',
                background: 'radial-gradient(circle, rgba(59,130,246,0.4), rgba(59,130,246,0.05))',
                boxShadow: '0 0 24px rgba(59,130,246,0.3)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 22, color: 'var(--gold)',
              }}
            >
              ✓
            </motion.div>
          </div>

          <div style={{
            fontFamily: 'var(--font-mono)', fontSize: 9, letterSpacing: '0.28em',
            color: 'var(--gold)', textTransform: 'uppercase', marginBottom: 20, opacity: 0.8,
          }}>
            // Access confirmed {archetypeName && `· Archetype: ${archetypeName}`}
          </div>

          <h1 style={{
            fontFamily: 'var(--font-heading)',
            fontSize: 'clamp(28px, 5vw, 52px)',
            fontWeight: 600,
            color: 'var(--text-primary)',
            lineHeight: 1.15,
            marginBottom: 20,
          }}>
            {archetypeName
              ? <>Your <span style={{ color: 'var(--gold)' }}>{archetypeName}</span> audit<br />is being prepared, {firstName}.</>
              : <>Your biological performance audit<br /><span style={{ color: 'var(--gold)' }}>is being prepared, {firstName}.</span></>
            }
          </h1>

          <p style={{
            fontFamily: 'var(--font-body)',
            fontSize: 16,
            color: 'var(--text-muted)',
            lineHeight: 1.75,
            maxWidth: 580,
            margin: '0 auto',
          }}>
            Based on your audit pattern, we've identified a specific biological mechanism capping your output.
            Your complete breakdown. including your score across all 8 markers. will be in your inbox within the next few minutes.
          </p>
        </motion.div>

        {/* ── 3 STEPS ── */}
        <RevealOnScroll>
          <div className="steps-grid" style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: 14,
            marginBottom: 72,
          }}>
            {[
              { step: '01', icon: '📬', title: 'Check Inbox', sub: 'Your full profile and access link are on their way now' },
              { step: '02', icon: '🔍', title: 'Review Results', sub: 'Read your archetype breakdown once before your call' },
              { step: '03', icon: '📅', title: 'Book Below', sub: 'Free 20-min call — Garrison interprets your results privately' },
            ].map(({ step, icon, title, sub }, i) => (
              <motion.div
                key={step}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1, duration: 0.4 }}
              >
                <GlassCard style={{ padding: '24px 20px', textAlign: 'center', height: '100%' }}>
                  <div style={{ fontSize: 28, marginBottom: 10 }}>{icon}</div>
                  <div style={{ fontFamily: 'var(--font-heading)', fontSize: 36, fontWeight: 700, color: 'var(--gold)', marginBottom: 10, lineHeight: 1 }}>
                    {step}
                  </div>
                  <div style={{ fontFamily: 'var(--font-body)', fontSize: 14, fontWeight: 500, color: 'var(--text-primary)', marginBottom: 8 }}>
                    {title}
                  </div>
                  <div style={{ fontFamily: 'var(--font-body)', fontSize: 12, color: 'var(--text-muted)', lineHeight: 1.55 }}>
                    {sub}
                  </div>
                </GlassCard>
              </motion.div>
            ))}
          </div>
        </RevealOnScroll>

        {/* ── IMMEDIATE BOOKING CTA — captures peak post-purchase motivation ── */}
        <div style={{ textAlign: 'center', marginBottom: 48 }}>
          <button
            onClick={() => document.getElementById('calendar-section')?.scrollIntoView({ behavior: 'smooth' })}
            className="btn-gold btn-gold-xl"
            style={{ display: 'inline-flex', marginBottom: 12 }}
          >
            Book Your Free Interpretation Call →
          </button>
          <p style={{
            fontFamily: 'var(--font-mono)',
            fontSize: 9,
            color: 'var(--text-faint)',
            letterSpacing: '0.12em',
            textTransform: 'uppercase',
          }}>
            Valued at $250 · Included free with your audit · 20 min with Garrison
          </p>
        </div>

        {/* ── POST-AUDIT VSL ── */}
        <RevealOnScroll>
          <div style={{ marginBottom: 72 }}>
            <div style={{
              fontFamily: 'var(--font-mono)', fontSize: 9, letterSpacing: '0.25em',
              color: 'var(--gold)', textTransform: 'uppercase', textAlign: 'center',
              marginBottom: 12, opacity: 0.7,
            }}>
              WATCH BEFORE YOU BOOK. 60 seconds
            </div>
            <h2 style={{
              fontFamily: 'var(--font-heading)',
              fontSize: 'clamp(22px, 3.5vw, 32px)',
              fontWeight: 600,
              color: 'var(--text-primary)',
              textAlign: 'center',
              marginBottom: 24,
            }}>
              What Happens on Your Interpretation Session
            </h2>

            {/* Post-audit VSL — vertical format */}
            <div style={{ maxWidth: 420, margin: '0 auto' }}>
              {process.env.NEXT_PUBLIC_POST_AUDIT_VIDEO_URL ? (
                <NativeVideo
                  src={process.env.NEXT_PUBLIC_POST_AUDIT_VIDEO_URL}
                  poster={process.env.NEXT_PUBLIC_POST_AUDIT_POSTER_URL}
                  aspectRatio={9 / 16}
                />
              ) : process.env.NEXT_PUBLIC_VIMEO_POST_AUDIT_URL ? (
                <div style={{ position: 'relative', paddingTop: '177.78%', borderRadius: 12, overflow: 'hidden' }}>
                  <iframe
                    src={process.env.NEXT_PUBLIC_VIMEO_POST_AUDIT_URL}
                    style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', border: 'none' }}
                    allow="autoplay; fullscreen; picture-in-picture"
                    allowFullScreen
                  />
                </div>
              ) : (
                <div style={{
                  background: 'var(--glass)',
                  border: '1px solid var(--border-glass)',
                  borderRadius: 12,
                  aspectRatio: '9/16',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  flexDirection: 'column', gap: 12,
                }}>
                  <div style={{
                    width: 64, height: 64, borderRadius: '50%',
                    background: 'rgba(59,130,246,0.12)',
                    border: '1px solid rgba(59,130,246,0.25)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: 26, color: 'var(--gold)',
                  }}>▶</div>
                  <p style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--text-faint)', letterSpacing: '0.15em', textTransform: 'uppercase' }}>
                    Video coming soon
                  </p>
                </div>
              )}
            </div>
          </div>
        </RevealOnScroll>

        {/* ── ASPIRATION GAP TABLE ── */}
        <RevealOnScroll>
          <div style={{ marginBottom: 72 }}>
            <h2 style={{
              fontFamily: 'var(--font-heading)',
              fontSize: 'clamp(24px, 4vw, 38px)',
              fontWeight: 600,
              color: 'var(--text-primary)',
              textAlign: 'center',
              marginBottom: 8,
            }}>
              Two Paths From Here
            </h2>
            <p style={{
              fontFamily: 'var(--font-body)',
              fontSize: 14,
              color: 'var(--text-muted)',
              textAlign: 'center',
              marginBottom: 28,
            }}>
              One requires a single decision. The other requires nothing.
            </p>

            <div style={{
              border: '1px solid var(--border-glass)',
              borderRadius: 12,
              overflow: 'hidden',
            }}>
              {/* Table header */}
              <div style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                background: 'rgba(15,30,50,0.6)',
              }}>
                <div style={{
                  padding: '16px 24px',
                  fontFamily: 'var(--font-mono)',
                  fontSize: 10,
                  letterSpacing: '0.2em',
                  textTransform: 'uppercase',
                  color: '#FF7070',
                  borderRight: '1px solid var(--border-glass)',
                }}>
                  Biological Deficit Continues
                </div>
                <div style={{
                  padding: '16px 24px',
                  fontFamily: 'var(--font-mono)',
                  fontSize: 10,
                  letterSpacing: '0.2em',
                  textTransform: 'uppercase',
                  color: 'var(--gold)',
                }}>
                  Biological Capacity Restored
                </div>
              </div>

              {ASPIRATION_ROWS.map((row, i) => (
                <div
                  key={i}
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '1fr 1fr',
                    borderTop: '1px solid var(--border-glass)',
                    background: i % 2 === 0 ? 'rgba(20,20,20,0.3)' : 'transparent',
                  }}
                >
                  <div style={{
                    padding: '14px 24px',
                    fontFamily: 'var(--font-body)',
                    fontSize: 13,
                    color: '#FFFFFF',
                    lineHeight: 1.55,
                    borderRight: '1px solid var(--border-glass)',
                  }}>
                    {row.deficit}
                  </div>
                  <div style={{
                    padding: '14px 24px',
                    fontFamily: 'var(--font-body)',
                    fontSize: 13,
                    color: '#FFFFFF',
                    lineHeight: 1.55,
                  }}>
                    {row.capacity}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </RevealOnScroll>

        {/* ── PATTERN INTERRUPT ── */}
        <RevealOnScroll>
          <div style={{
            background: 'rgba(255,70,70,0.04)',
            border: '1px solid rgba(255,70,70,0.12)',
            borderRadius: 10,
            padding: '24px 28px',
            marginBottom: 72,
          }}>
            <div style={{
              fontFamily: 'var(--font-mono)', fontSize: 9, letterSpacing: '0.22em',
              color: '#FF7070', textTransform: 'uppercase', marginBottom: 12, opacity: 0.8,
            }}>
              // Cost of inaction
            </div>
            <p style={{ fontFamily: 'var(--font-body)', fontSize: 14, color: '#FFFFFF', lineHeight: 1.75, margin: 0 }}>
              <strong style={{ color: '#FF6B6B' }}>Most founders close this page without booking.</strong> Here's what that decision looks like in 12 months: the same pattern still running. The same ceiling capping your output. The same gap between who you know you can be and who you're showing up as. with no clearer understanding of what's actually driving it. The audit gives you the map. The call is where we read it together. One is incomplete without the other.
            </p>
          </div>
        </RevealOnScroll>

        {/* ── CALL FRAME ── */}
        <RevealOnScroll>
          <div style={{ marginBottom: 32, textAlign: 'center' }}>

            {/* Scarcity strip */}
            <div style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 10,
              background: 'rgba(255,70,70,0.05)',
              border: '1px solid rgba(255,70,70,0.15)',
              borderRadius: 6,
              padding: '8px 18px',
              marginBottom: 20,
            }}>
              <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#FF7070', boxShadow: '0 0 8px #FF7070', animation: 'pulse 2s ease-in-out infinite' }} />
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: '#FF9090', letterSpacing: '0.12em', textTransform: 'uppercase' }}>
                Garrison reviews each audit personally · Slots fill fast
              </span>
            </div>

            {/* Testimonial Slider */}
            <RevealOnScroll>
              <div style={{ marginBottom: 56 }}>
                <div style={{
                  fontFamily: 'var(--font-mono)', fontSize: 9, letterSpacing: '0.28em',
                  color: 'var(--gold)', textTransform: 'uppercase', marginBottom: 20, opacity: 0.7,
                  textAlign: 'center',
                }}>
                  // What founders are saying
                </div>
                <TestimonialSlider />
              </div>
            </RevealOnScroll>

            <div style={{
              fontFamily: 'var(--font-mono)', fontSize: 9, letterSpacing: '0.28em',
              color: 'var(--gold)', textTransform: 'uppercase', marginBottom: 16, opacity: 0.7,
            }}>
              // Included with your audit
            </div>
            <h2 style={{
              fontFamily: 'var(--font-heading)',
              fontSize: 'clamp(26px, 4.5vw, 44px)',
              fontWeight: 600,
              color: 'var(--text-primary)',
              lineHeight: 1.2,
              marginBottom: 12,
            }}>
              Your Free 20-Minute<br />
              <span style={{ color: 'var(--gold)' }}>Private Interpretation Call</span>
            </h2>
            <p style={{
              fontFamily: 'var(--font-body)',
              fontSize: 15,
              color: 'var(--text-muted)',
              lineHeight: 1.7,
              maxWidth: 560,
              margin: '0 auto 20px',
            }}>
              This is not a sales call. Garrison personally reviews your audit results,
              walks through your archetype pattern, and identifies the 2-3 highest-ROI
              biological interventions specific to your profile. This call alone is worth
              more than the audit.
            </p>
            <div style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              background: 'rgba(59,130,246,0.08)',
              border: '1px solid rgba(59,130,246,0.2)',
              borderRadius: 8,
              padding: '10px 20px',
              marginBottom: 28,
            }}>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--text-muted)', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
                Valued at $250 · Included free with your $17 audit
              </span>
            </div>

            {/* Call proof items */}
            <div style={{
              display: 'flex',
              flexDirection: 'column',
              gap: 10,
              maxWidth: 520,
              margin: '0 auto 40px',
              textAlign: 'left',
            }}>
              {CALL_PROOF_ITEMS.map((item, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: -12 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.08, duration: 0.35 }}
                  className="item"
                >
                  <span className="item-icon gold">{item.icon}</span>
                  <span className="item-text" style={{ fontSize: 13 }}>{item.text}</span>
                </motion.div>
              ))}
            </div>
          </div>

          {/* ── GHL CALENDAR EMBED ── */}
          <div ref={calendarRef} id="calendar-section">
            <GlassCard accent="bump" style={{ padding: '32px', overflow: 'hidden' }}>
              <AnimatePresence>
                {calendarVisible && (
                  <motion.div
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4 }}
                  >
                    {calendarUrl ? (
                      <iframe
                        src={calendarUrl}
                        style={{
                          width: '100%',
                          minHeight: 680,
                          border: 'none',
                          borderRadius: 8,
                          background: 'transparent',
                        }}
                        title="Book Your Interpretation Session"
                        loading="lazy"
                      />
                    ) : (
                      <div style={{
                        minHeight: 400,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexDirection: 'column',
                        gap: 12,
                        background: 'rgba(20,40,65,0.3)',
                        borderRadius: 8,
                        border: '1px dashed var(--border-glass)',
                        padding: 40,
                      }}>
                        <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--text-faint)', letterSpacing: '0.15em', textTransform: 'uppercase' }}>
                          Set NEXT_PUBLIC_GHL_CALENDAR_URL to activate calendar embed
                        </div>
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </GlassCard>
          </div>
        </RevealOnScroll>

        {/* Footer note */}
        <div style={{ marginTop: 80, textAlign: 'center' }}>
          <p style={{
            fontFamily: 'var(--font-mono)',
            fontSize: 10,
            color: 'var(--text-faint)',
            letterSpacing: '0.1em',
            textTransform: 'uppercase',
          }}>
            FOUNDER ASCENSION · Questions? Reply to your receipt email.
          </p>
        </div>
      </main>

      <style>{`
        @media (max-width: 640px) {
          .steps-grid { grid-template-columns: 1fr !important; }
        }
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.4; }
        }
      `}</style>
    </div>
  )
}
