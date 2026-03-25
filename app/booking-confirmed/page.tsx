'use client'

import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import RevealOnScroll from '@/components/ui/RevealOnScroll'
import GlassCard from '@/components/ui/GlassCard'
import { logStep } from '@/lib/analytics'
import { loadSession } from '@/lib/scoring'
import { ARCHETYPES } from '@/lib/archetypes'
import { Spotlight } from '@/components/ui/spotlight'

const CALL_STRUCTURE = [
  { num: '01', title: 'Results Review (5 min)', body: 'Garrison reviews your archetype score, your primary bottleneck, and the secondary patterns that showed up in your quiz.' },
  { num: '02', title: 'Biological Deep Dive (10 min)', body: 'He\'ll explain the specific mechanism at play in your biology. not generic information, the pattern your answers revealed.' },
  { num: '03', title: 'What Comes Next (5 min)', body: 'Whether that\'s bloodwork, a protocol, or a deeper engagement. you\'ll leave with a clear next action, not a vague recommendation.' },
]

const MECHANISM_POINTS = [
  'The biological performance framework Garrison uses isn\'t wellness. it\'s systems optimization. Every protocol is built on the metabolic foundation first, hormones second, peptides third.',
  'The diagnostic call isn\'t about telling you what to take. It\'s about identifying which upstream variable is driving your downstream symptoms. and building the intervention sequence around that specific finding.',
  'Most founders are treating symptoms. The call is about finding the mechanism. Those are not the same thing, and the difference in outcome is significant.',
]

export default function BookingConfirmedPage() {
  const [firstName, setFirstName] = useState('Founder')
  const [archetypeName, setArchetypeName] = useState('')

  useEffect(() => {
    window.scrollTo(0, 0)
    logStep('booking_confirmed_view')
    const session = loadSession()
    if (session) {
      setFirstName(session.firstName || 'Founder')
      if (session.winner) setArchetypeName(ARCHETYPES[session.winner]?.name || '')
    }
  }, [])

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
      <Spotlight size={480} color="rgba(59,130,246,0.06)" />

      <header style={{
        padding: '20px 24px',
        textAlign: 'center',
        borderBottom: '1px solid var(--border-glass)',
        background: 'rgba(0,0,0,0.9)',
        backdropFilter: 'blur(12px)',
      }}>
        <img src="/fa-logo.jpg" alt="Founder Ascension" style={{ height: 32, width: 'auto', objectFit: 'contain', mixBlendMode: 'lighten' }} />
      </header>

      <main style={{ maxWidth: 720, margin: '0 auto', padding: '64px 24px 120px' }}>

        {/* Confirmation */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          style={{ textAlign: 'center', marginBottom: 64 }}
        >
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 10,
            background: 'rgba(59,130,246,0.1)',
            border: '1px solid rgba(59,130,246,0.2)',
            borderRadius: 6,
            padding: '8px 20px',
            marginBottom: 28,
          }}>
            <span style={{ fontSize: 16 }}>✓</span>
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--gold)', letterSpacing: '0.18em', textTransform: 'uppercase' }}>
              {archetypeName ? `${archetypeName} · Session confirmed` : 'Your session is confirmed'}
            </span>
          </div>

          <h1 style={{
            fontFamily: 'var(--font-heading)',
            fontSize: 'clamp(28px, 5vw, 48px)',
            fontWeight: 600,
            color: 'var(--text-primary)',
            lineHeight: 1.2,
            marginBottom: 20,
          }}>
            {firstName !== 'Founder' ? `${firstName}, here's what happens next.` : "Here's what happens next."}
          </h1>

          <p style={{
            fontFamily: 'var(--font-body)',
            fontSize: 16,
            color: 'var(--text-muted)',
            lineHeight: 1.7,
            maxWidth: 520,
            margin: '0 auto',
          }}>
            A confirmation email is on its way with everything you need. The session is 20 minutes.
            Here's how to show up prepared.
          </p>
        </motion.div>

        {/* Call structure */}
        <RevealOnScroll>
          <div style={{ marginBottom: 64 }}>
            <div className="section-label" style={{ marginBottom: 24 }}>Call Structure</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {CALL_STRUCTURE.map(({ num, title, body }) => (
                <GlassCard key={num} style={{ padding: '20px 24px' }}>
                  <div style={{ display: 'flex', gap: 20, alignItems: 'flex-start' }}>
                    <div style={{ fontFamily: 'var(--font-heading)', fontSize: 28, fontWeight: 700, color: 'var(--gold)', flexShrink: 0, lineHeight: 1 }}>
                      {num}
                    </div>
                    <div>
                      <div style={{ fontFamily: 'var(--font-body)', fontSize: 15, fontWeight: 500, color: 'var(--text-primary)', marginBottom: 6 }}>
                        {title}
                      </div>
                      <div style={{ fontFamily: 'var(--font-body)', fontSize: 13, color: 'var(--text-muted)', lineHeight: 1.65 }}>
                        {body}
                      </div>
                    </div>
                  </div>
                </GlassCard>
              ))}
            </div>
          </div>
        </RevealOnScroll>

        {/* Mechanism education */}
        <RevealOnScroll>
          <div style={{ marginBottom: 64 }}>
            <div className="section-label" style={{ marginBottom: 20 }}>Before Your Session</div>
            <h2 style={{
              fontFamily: 'var(--font-heading)',
              fontSize: 'clamp(22px, 4vw, 32px)',
              fontWeight: 600,
              color: 'var(--text-primary)',
              marginBottom: 20,
            }}>
              The framework Garrison uses to interpret your results.
            </h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {MECHANISM_POINTS.map((p, i) => (
                <div key={i} style={{
                  background: 'var(--glass2)',
                  border: '1px solid var(--border-glass)',
                  borderRadius: 8,
                  padding: '16px 20px',
                  fontFamily: 'var(--font-body)',
                  fontSize: 14,
                  color: 'var(--text-body)',
                  lineHeight: 1.75,
                  borderLeft: '2px solid var(--gold)',
                }}>
                  {p}
                </div>
              ))}
            </div>
          </div>
        </RevealOnScroll>

        {/* Pre-call action */}
        <RevealOnScroll>
          <div className="psych-block" style={{ marginBottom: 48 }}>
            <div className="psych-label">Pre-Call Action</div>
            <p style={{
              fontFamily: 'var(--font-body)',
              fontSize: 15,
              color: '#FFFFFF',
              lineHeight: 1.7,
              margin: 0,
            }}>
              Between now and your session: review your audit results once more and note the 1-2 findings that most surprised you.
              Garrison will start there. it's the most efficient way to use the 20 minutes and ensures you leave with the specific clarity that matters to you.
            </p>
          </div>
        </RevealOnScroll>

        {/* Add to calendar reminder */}
        <RevealOnScroll>
          <div style={{ textAlign: 'center' }}>
            <p style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--text-faint)', letterSpacing: '0.12em', textTransform: 'uppercase', marginBottom: 8 }}>
              Don't forget your session
            </p>
            <p style={{ fontFamily: 'var(--font-body)', fontSize: 14, color: 'var(--text-muted)', lineHeight: 1.6 }}>
              A reminder was sent to your email. Check your confirmation for the calendar link.
              No-shows forfeit the session slot. if you need to reschedule, use the link in your email at least 2 hours before.
            </p>
          </div>
        </RevealOnScroll>
      </main>
    </div>
  )
}
