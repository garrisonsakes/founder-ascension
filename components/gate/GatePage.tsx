'use client'

import { useEffect } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import type { Archetype } from '@/lib/archetypes'
import { ROUTES, FUNNEL_META } from '@/lib/constants'
import RevealOnScroll from '@/components/ui/RevealOnScroll'
import GlassCard from '@/components/ui/GlassCard'
import { pixelViewContent } from '@/lib/pixel'
import { logStep } from '@/lib/analytics'
import GateUrgencyStrip from '@/components/gate/GateUrgencyStrip'
import ExitIntentOverlay from '@/components/gate/ExitIntentOverlay'
import SocialProofTicker from '@/components/ui/SocialProofTicker'
import { Spotlight } from '@/components/ui/spotlight'

// Archetype-specific fake data shown blurred behind the paywall lock
// Each set is calibrated to the archetype's core biological pattern
const PREVIEW_DATA: Record<string, string[]> = {
  DD: [
    'HPA Axis Status: Stage 2 Dysregulation. Correctable',
    'Primary Bottleneck: Cortisol Diurnal Pattern Inversion',
    'Cognitive Impact Score: 63%. High Risk',
    'Recovery Index: 51%. Alarming Fatigue',
    'Recommended Priority: Immediate HPA axis reset protocol',
  ],
  FO: [
    'Cognitive Performance Index: 58% of Baseline. Declining',
    'Primary Bottleneck: Acetylcholine Precursor Depletion',
    'Neuroinflammation Markers: Elevated. Mild-Moderate Range',
    'Focus Architecture: Fragmented. Context-holding impaired',
    'Recommended Priority: Neurological substrate restoration',
  ],
  HHP: [
    'Androgen Function: Suppressed. Utilization Deficit Identified',
    'Primary Bottleneck: SHBG Elevation. Binding Free Testosterone',
    'Drive Architecture: Dopamine Circuit Underactivation',
    'Body Composition Shift: Active. Cortisol/Testosterone Imbalance',
    'Recommended Priority: Free T optimization, SHBG suppression',
  ],
  TA: [
    'Environmental Load Score: Elevated. High Concern Pattern',
    'Primary Bottleneck: Endocrine Disruption via PFAS/Metal Accumulation',
    'Detox Pathway Status: Compromised. Phase II Impaired',
    'Hormone Receptor Sensitivity: 41% of Optimal',
    'Recommended Priority: Detox pathway activation, exposure reduction',
  ],
  RO: [
    'Protocol Efficacy Score: 62%. Sequencing Suboptimal',
    'Primary Gap: Upstream Foundation Data Incomplete',
    'Cortisol Rhythm Status: Unoptimized. Performance Ceiling Active',
    'Thyroid Function (T3): Below Performance Threshold',
    'Recommended Priority: Foundation audit, protocol stack sequencing',
  ],
}

interface Props { archetype: Archetype }

// Archetype-specific urgency lines for below the CTA
const ARCHETYPE_URGENCY: Record<string, string> = {
  DD: "Every week the cortisol pattern stays inverted, the downstream cascade compounds. Your HPA axis doesn\u2019t pause while you decide.",
  FO: "Acetylcholine depletion is progressive. The cognitive gap you\u2019re experiencing now will be wider in 6 months without intervention.",
  HHP: "SHBG continues binding free testosterone every day this goes unaddressed. The drive suppression deepens, not stabilizes.",
  TA: "Environmental load accumulates. Every month of continued exposure makes the reversal protocol longer and harder.",
  RO: "Your current protocol is building on incomplete data. Every cycle without the missing upstream markers is a cycle partially wasted.",
}

export default function GatePage({ archetype }: Props) {
  const router = useRouter()

  useEffect(() => {
    window.scrollTo(0, 0)
    logStep('gate_view', { archetype: archetype.key, archetypeName: archetype.name })
    // Note: pixelInitiateCheckout fires on the actual /checkout page only.
    // Gate view tracking handled by pixelGateView in processing.tsx → cleaner funnel data.

    // Prefetch next step so checkout loads instantly on CTA click
    router.prefetch(ROUTES.CHECKOUT)
  }, [archetype.key, archetype.name, router])

  return (
    <div style={{ minHeight: '100vh', background: 'var(--base)', position: 'relative', overflow: 'hidden' }}>
      <ExitIntentOverlay archetypeKey={archetype.key} />
      <SocialProofTicker delay={18000} interval={25000} />

      {/* ── BACKGROUND ── */}
      <div style={{
        position: 'fixed',
        inset: 0,
        background: `
          radial-gradient(ellipse 60% 40% at 30% 20%, rgba(59,130,246,0.05) 0%, transparent 60%),
          radial-gradient(ellipse 50% 35% at 80% 80%, rgba(0,200,255,0.04) 0%, transparent 60%)
        `,
        pointerEvents: 'none',
      }} />

      {/* ── URGENCY STRIP ── */}
      <GateUrgencyStrip />

      {/* ── HEADER ── */}
      <header style={{
        padding: '20px 24px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        borderBottom: '1px solid var(--border-glass)',
        background: 'rgba(0,0,0,0.8)',
        backdropFilter: 'blur(12px)',
        position: 'sticky',
        top: 0,
        zIndex: 50,
      }}>
        <img src="/fa-logo.jpg" alt="Founder Ascension" style={{ height: 32, width: 'auto', objectFit: 'contain', mixBlendMode: 'lighten' }} />
        <div style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--text-faint)', letterSpacing: '0.15em', textTransform: 'uppercase' }}>
          Audit Results Ready
        </div>
      </header>

      {/* ── MAIN ── */}
      <main className="gate-main" style={{ maxWidth: 760, margin: '0 auto', padding: '64px 24px 120px' }}>

        {/* Archetype badge */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          <span className="offer-tag tag-archetype" style={{ marginBottom: 24 }}>
            {archetype.name} · {archetype.shortName}
          </span>
        </motion.div>

        {/* Headline */}
        <motion.h1
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          style={{
            fontFamily: 'var(--font-heading)',
            fontSize: 'clamp(28px, 5vw, 48px)',
            fontWeight: 600,
            color: 'var(--text-primary)',
            lineHeight: 1.15,
            marginBottom: 32,
          }}
        >
          {archetype.gateHeadline}
        </motion.h1>

        {/* Free Insight Hook */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          <GlassCard className="card-bump" tilt style={{ padding: '28px 32px', marginBottom: 40 }}>
            <div style={{
              fontFamily: 'var(--font-mono)',
              fontSize: 9,
              letterSpacing: '0.22em',
              color: 'var(--gold)',
              textTransform: 'uppercase',
              marginBottom: 14,
            }}>
              // Free Insight. Based on your audit pattern
            </div>
            <p style={{
              fontFamily: 'var(--font-body)',
              fontSize: 15,
              lineHeight: 1.75,
              color: 'var(--text-body)',
            }}>
              {archetype.freeInsightHook}
            </p>
          </GlassCard>
        </motion.div>

        {/* Blurred Result Preview */}
        <RevealOnScroll>
          <div style={{
            background: 'var(--glass)',
            border: '1px solid var(--border-glass)',
            borderRadius: 12,
            padding: '28px 32px',
            marginBottom: 40,
            position: 'relative',
            overflow: 'hidden',
          }}>
            {/* Scan line animation over locked preview */}
            <div className="gate-scan-line" />
            {/* Mouse-following spotlight on the locked preview card */}
            <Spotlight size={280} color="rgba(59,130,246,0.15)" />

            {/* Blur overlay */}
            <div style={{
              position: 'absolute',
              inset: 0,
              backdropFilter: 'blur(6px)',
              background: 'rgba(0,0,0,0.6)',
              zIndex: 2,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexDirection: 'column',
              gap: 16,
              borderRadius: 12,
            }}>
              <div style={{
                fontFamily: 'var(--font-mono)',
                fontSize: 11,
                letterSpacing: '0.2em',
                color: 'var(--gold)',
                textTransform: 'uppercase',
              }}>
                🔒 Full Profile Locked
              </div>
              <p style={{
                fontFamily: 'var(--font-body)',
                fontSize: 13,
                color: 'var(--text-muted)',
                textAlign: 'center',
                maxWidth: 280,
              }}>
                Unlock your complete biological performance breakdown for $17
              </p>
            </div>

            {/* Fake blurred content underneath. archetype-specific */}
            <div style={{ filter: 'blur(8px)', userSelect: 'none', pointerEvents: 'none' }}>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--gold)', marginBottom: 12, opacity: 0.6 }}>
                // BIOLOGICAL PERFORMANCE PROFILE. {archetype.name.toUpperCase()}
              </div>
              {PREVIEW_DATA[archetype.key].map((line, i) => (
                <div key={i} style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: 12,
                  color: i === 0 ? 'var(--text-primary)' : 'var(--text-muted)',
                  padding: '8px 0',
                  borderBottom: '1px solid var(--border-glass)',
                }}>
                  {line}
                </div>
              ))}
            </div>
          </div>
        </RevealOnScroll>

        {/* CTA */}
        <RevealOnScroll delay={100}>
          <div style={{ textAlign: 'center' }}>
            <Link href={ROUTES.CHECKOUT} className="btn-gold btn-gold-xl" style={{ display: 'inline-flex', width: '100%', maxWidth: 480, justifyContent: 'center' }}>
              🔓 Unlock My Full Profile. $17 →
            </Link>
            <p style={{
              fontFamily: 'var(--font-mono)',
              fontSize: 10,
              color: 'var(--text-faint)',
              textTransform: 'uppercase',
              letterSpacing: '0.12em',
              marginTop: 14,
            }}>
              Instant access · Free interpretation call included · 30-day guarantee
            </p>
            <p style={{
              fontFamily: 'var(--font-body)',
              fontSize: 13,
              color: 'var(--text-muted)',
              marginTop: 12,
              lineHeight: 1.6,
              maxWidth: 480,
              margin: '12px auto 0',
              textAlign: 'center',
            }}>
              Your $17 includes a free 20-minute interpretation call with Garrison to review your results personally. Most founders say the call alone is worth 10x.
            </p>
            <div style={{
              marginTop: 20,
              padding: '14px 20px',
              background: 'rgba(59,130,246,0.04)',
              border: '1px solid rgba(59,130,246,0.12)',
              borderRadius: 8,
              maxWidth: 480,
              margin: '20px auto 0',
            }}>
              <p style={{
                fontFamily: 'var(--font-body)',
                fontSize: 12,
                color: 'var(--text-muted)',
                lineHeight: 1.6,
                textAlign: 'center',
                margin: 0,
              }}>
                🛡️ <strong style={{ color: 'var(--text-primary)' }}>30-day money-back guarantee.</strong>{' '}
                If the audit doesn&apos;t surface at least one measurable biological bottleneck, reply to your receipt for a full refund. No questions.
              </p>
            </div>
            {/* Archetype-specific urgency */}
            <p style={{
              fontFamily: 'var(--font-body)',
              fontSize: 12,
              color: 'var(--text-muted)',
              lineHeight: 1.6,
              textAlign: 'center',
              marginTop: 16,
              fontStyle: 'italic',
              opacity: 0.8,
            }}>
              {ARCHETYPE_URGENCY[archetype.key]}
            </p>
            {/* Session expiry */}
            <p style={{
              fontFamily: 'var(--font-mono)',
              fontSize: 9,
              color: 'var(--text-faint)',
              textAlign: 'center',
              letterSpacing: '0.12em',
              textTransform: 'uppercase',
              marginTop: 12,
            }}>
              ⏱ Your quiz responses are stored for 48 hours. After that, you&apos;ll need to retake the audit.
            </p>
          </div>
        </RevealOnScroll>

        {/* Symptom signals */}
        <RevealOnScroll delay={200}>
          <div style={{ marginTop: 64 }}>
            <div className="section-label">Your Pattern Signals</div>
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
              gap: 10,
              marginTop: 16,
            }}>
              {archetype.symptoms.map((s, i) => (
                <div key={i} className="item">
                  <span className="item-icon gold">◆</span>
                  <span className="item-text">{s}</span>
                </div>
              ))}
            </div>
          </div>
        </RevealOnScroll>

        {/* Core message */}
        <RevealOnScroll delay={100}>
          <div style={{ marginTop: 48 }}>
            <GlassCard style={{ padding: '24px 28px' }}>
              <p style={{
                fontFamily: 'var(--font-heading)',
                fontSize: 24,
                fontWeight: 500,
                color: 'var(--gold)',
                lineHeight: 1.4,
                fontStyle: 'italic',
              }}>
                "{archetype.coreMessage}"
              </p>
              <p style={{
                fontFamily: 'var(--font-mono)',
                fontSize: 10,
                color: 'var(--text-faint)',
                letterSpacing: '0.15em',
                textTransform: 'uppercase',
                marginTop: 12,
              }}>
               . Garrison Sakes, Founder Ascension
              </p>
            </GlassCard>
          </div>
        </RevealOnScroll>

        {/* Mobile + scan animation styles */}
      <style>{`
        @keyframes gateScan {
          0%   { top: -2px; opacity: 0; }
          5%   { opacity: 1; }
          95%  { opacity: 1; }
          100% { top: 100%; opacity: 0; }
        }
        .gate-scan-line {
          position: absolute;
          left: 0; right: 0;
          height: 2px;
          background: linear-gradient(to right, transparent, rgba(59,130,246,0.7), transparent);
          box-shadow: 0 0 12px rgba(59,130,246,0.5);
          z-index: 3;
          animation: gateScan 3.5s ease-in-out infinite;
          pointer-events: none;
        }
        @media (max-width: 640px) {
          .gate-preview-card { padding: 20px 16px !important; }
          .gate-insight-card { padding: 20px 20px !important; }
          .gate-cta-btn { width: 100% !important; max-width: 100% !important; }
        }
      `}</style>

      {/* Second CTA */}
        <RevealOnScroll delay={100}>
          <div style={{ textAlign: 'center', marginTop: 64 }}>
            <p style={{
              fontFamily: 'var(--font-body)',
              fontSize: 15,
              color: 'var(--text-muted)',
              marginBottom: 24,
              maxWidth: 480,
              margin: '0 auto 24px',
              lineHeight: 1.7,
            }}>
              {FUNNEL_META.qualifier}
            </p>
            <Link href={ROUTES.CHECKOUT} className="btn-gold btn-gold-xl" style={{ display: 'inline-flex', width: '100%', maxWidth: 480, justifyContent: 'center' }}>
              🔓 Unlock My Full Profile. $17 →
            </Link>
          </div>
        </RevealOnScroll>
      </main>

      {/* ── STICKY MOBILE CTA ── */}
      {/* Shows on mobile after user has scrolled past the first CTA */}
      <div style={{
        position: 'fixed',
        bottom: 0,
        left: 0,
        right: 0,
        padding: '12px 16px calc(12px + env(safe-area-inset-bottom, 0px))',
        background: 'linear-gradient(to top, rgba(0,0,0,0.98) 0%, rgba(0,0,0,0.95) 100%)',
        borderTop: '1px solid rgba(59,130,246,0.12)',
        backdropFilter: 'blur(16px)',
        zIndex: 100,
        display: 'none',
      }} className="gate-sticky-cta">
        <Link href={ROUTES.CHECKOUT} className="btn-gold btn-gold-lg" style={{ width: '100%', justifyContent: 'center', display: 'flex' }}>
          🔓 Unlock My Full Profile. $17 →
        </Link>
      </div>
    </div>
  )
}
