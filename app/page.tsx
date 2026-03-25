'use client'

import dynamic from 'next/dynamic'
import Link from 'next/link'
import { motion } from 'framer-motion'
import RevealOnScroll from '@/components/ui/RevealOnScroll'
import StatCounter from '@/components/lander/StatCounter'
import { Spotlight } from '@/components/ui/spotlight'
import NativeVideo from '@/components/ui/NativeVideo'
import { useEffect, useState } from 'react'
import { pixelViewContent } from '@/lib/pixel'
import { captureAttribution, logStep } from '@/lib/analytics'
// SocialProofTicker removed from lander
import LanderExitIntent from '@/components/lander/LanderExitIntent'
import { ROUTES, SOCIAL_PROOF } from '@/lib/constants'

const DNAHelix = dynamic(() => import('@/components/lander/DNAHelix'), {
  ssr: false,
  loading: () => null,
})

const LanderGSAP = dynamic(() => import('@/components/lander/LanderGSAP'), {
  ssr: false,
  loading: () => null,
})

// Spline 3D scene. only loads if NEXT_PUBLIC_SPLINE_HERO_URL is set
const SplineScene = dynamic(
  () => import('@/components/ui/splite').then(m => ({ default: m.SplineScene })),
  { ssr: false, loading: () => null }
)

const PROBLEM_STATS = [
  { value: 63, label: 'Cognitive Output Suppressed', sublabel: 'vs. biological capacity', color: 'var(--gold)' },
  { value: 51, label: 'Recovery Incomplete', sublabel: 'founders with HRV under 35ms', color: 'var(--cyan)' },
  { value: 57, label: 'Hormonal Dysfunction', sublabel: 'low free T while "normal"', color: 'var(--purple)' },
]

const SYMPTOMS = [
  'Context-switching fatigue that costs 45+ minutes per deep work block',
  'Decision quality degrades after 3pm regardless of sleep',
  'Drive that used to be automatic now requires effort to access',
  'Body composition that doesn\'t respond to training the way it should',
  'Sleep that\'s happening but not actually recovering you',
  'Bloodwork that comes back "normal" while you operate at 60%',
]

export default function LanderPage() {
  const [showStickyCTA, setShowStickyCTA] = useState(false)

  useEffect(() => {
    captureAttribution()
    pixelViewContent({ name: 'FA_VSL_Lander', value: 17 })
    logStep('lander_view')

    // Show sticky CTA after scrolling 1 viewport height
    const onScroll = () => setShowStickyCTA(window.scrollY > window.innerHeight * 0.85)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <div style={{ minHeight: '100vh', background: 'var(--base)', overflowX: 'hidden' }}>
      <LanderGSAP />

      {/* ── HEADER ── */}
      <header style={{
        position: 'fixed',
        top: 0, left: 0, right: 0,
        padding: '16px 24px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        background: 'rgba(0,0,0,0.9)',
        backdropFilter: 'blur(20px)',
        WebkitBackdropFilter: 'blur(20px)',
        borderBottom: '1px solid rgba(255,255,255,0.06)',
        zIndex: 100,
      }}>
        <Link href="/" style={{ display: 'flex', alignItems: 'center' }}>
          <img src="/fa-logo.jpg" alt="Founder Ascension" style={{ height: 32, width: 'auto', objectFit: 'contain', mixBlendMode: 'lighten' }} />
        </Link>
        <Link href="/quiz" className="btn-gold header-cta" style={{ padding: '10px 22px', fontSize: 13, width: 'auto', minHeight: 'auto', textTransform: 'uppercase' }}>
          Find My Bottleneck →
        </Link>
      </header>

      {/* ── HERO ── */}
      <section style={{
        position: 'relative',
        minHeight: 'auto',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        paddingTop: 80,
        paddingBottom: 20,
        overflow: 'hidden',
      }}>
        {/* 3D Neural Mesh background */}
        <DNAHelix />

        {/* Mouse-following spotlight. desktop only */}
        <Spotlight size={500} color="rgba(59,130,246,0.08)" className="z-[1]" />

        {/* Radial gold gradient over mesh */}
        <div style={{
          position: 'absolute',
          inset: 0,
          background: 'radial-gradient(ellipse 60% 50% at 50% 50%, rgba(59,130,246,0.04) 0%, transparent 70%)',
          pointerEvents: 'none',
          zIndex: 1,
        }} />

        {/* Spline 3D scene. right column on wide screens, env-gated */}
        {process.env.NEXT_PUBLIC_SPLINE_HERO_URL && (
          <div style={{
            position: 'absolute',
            right: 0, top: 0, bottom: 0,
            width: '42%',
            zIndex: 1,
            pointerEvents: 'none',
          }} className="spline-hero-col">
            <SplineScene
              scene={process.env.NEXT_PUBLIC_SPLINE_HERO_URL}
              style={{ width: '100%', height: '100%' }}
            />
          </div>
        )}

        {/* Bottom fade */}
        <div style={{
          position: 'absolute',
          bottom: 0, left: 0, right: 0,
          height: 200,
          background: 'linear-gradient(to bottom, transparent, var(--base))',
          pointerEvents: 'none',
          zIndex: 2,
        }} />

        <div style={{
          position: 'relative',
          zIndex: 3,
          maxWidth: 860,
          margin: '0 auto',
          padding: '40px 32px',
          textAlign: 'center',
          background: 'none',
        }}>

          {/* Headline */}
          <motion.h1
            data-gsap="hero-headline"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.25 }}
            style={{
              fontFamily: 'var(--font-heading)',
              fontSize: 'clamp(32px, 6.5vw, 72px)',
              fontWeight: 900,
              color: '#FFFFFF',
              lineHeight: 1.05,
              marginBottom: 24,
              letterSpacing: '-0.03em',
              textTransform: 'uppercase',
              textShadow: '0 0 8px rgba(0,0,0,1), 0 0 20px rgba(0,0,0,0.95), 0 0 40px rgba(0,0,0,0.8), 0 2px 60px rgba(0,0,0,0.7)',
            }}
          >
            Your biology is your<br />
            business&apos;s most important<br />
            <span style={{ color: 'var(--gold-bright)' }}>operating system.</span>
          </motion.h1>

          {/* Sub */}
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            style={{
              fontFamily: 'var(--font-body)',
              fontSize: 'clamp(15px, 2.2vw, 18px)',
              fontWeight: 600,
              color: '#FFFFFF',
              letterSpacing: '0.02em',
              lineHeight: 1.75,
              textShadow: '0 2px 8px rgba(0,0,0,1), 0 0 20px rgba(0,0,0,1), 0 0 40px rgba(0,0,0,0.9), 0 0 60px rgba(0,0,0,0.7)',
              background: 'rgba(0,0,0,0.45)',
              borderRadius: 10,
              padding: '16px 20px',
              marginBottom: 40,
              maxWidth: 640,
              margin: '0 auto 40px',
            }}
          >
            This 60-second audit identifies the biological mechanism behind your brain fog, crashed energy, and declining output — the bottleneck your doctor missed.
          </motion.p>

          {/* CTA */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.55 }}
          >
            <Link href="/quiz" data-gsap="cta-pulse" className="btn-gold btn-gold-xl" style={{ marginBottom: 0 }}>
              Find Your Biological Bottleneck (60 sec) →
            </Link>
          </motion.div>

          {/* VSL — vertical format, glassmorphic container */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.65 }}
            style={{
              marginTop: 40,
              marginBottom: 32,
              maxWidth: 420,
              marginLeft: 'auto',
              marginRight: 'auto',
              background: 'rgba(15, 23, 42, 0.6)',
              border: '1px solid rgba(255, 255, 255, 0.1)',
              borderRadius: 16,
              padding: 4,
              backdropFilter: 'blur(20px)',
              WebkitBackdropFilter: 'blur(20px)',
              boxShadow: '0 8px 60px rgba(0, 0, 0, 0.5), 0 0 40px rgba(59, 130, 246, 0.06)',
            }}
          >
            {process.env.NEXT_PUBLIC_VSL_VIDEO_URL ? (
              <NativeVideo
                src={process.env.NEXT_PUBLIC_VSL_VIDEO_URL}
                poster={process.env.NEXT_PUBLIC_VSL_POSTER_URL}
                aspectRatio={9 / 16}
              />
            ) : process.env.NEXT_PUBLIC_VSL_VIMEO_URL ? (
              <div style={{ position: 'relative', paddingTop: '177.78%', borderRadius: 12, overflow: 'hidden', maxWidth: 400, margin: '0 auto' }}>
                <iframe
                  src={process.env.NEXT_PUBLIC_VSL_VIMEO_URL}
                  style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', border: 'none' }}
                  allow="autoplay; fullscreen; picture-in-picture"
                  allowFullScreen
                />
              </div>
            ) : (
              <div style={{
                background: 'radial-gradient(ellipse 60% 60% at 50% 50%, rgba(59,130,246,0.06) 0%, rgba(15,23,42,0.8) 70%)',
                border: '1px solid rgba(255,255,255,0.05)',
                borderRadius: 12,
                aspectRatio: '9/16',
                maxWidth: 400,
                margin: '0 auto',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 16,
              }}>
                <div style={{
                  width: 72, height: 72,
                  borderRadius: '50%',
                  background: 'rgba(59,130,246,0.15)',
                  border: '1px solid rgba(59,130,246,0.3)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  boxShadow: '0 0 40px rgba(59,130,246,0.15)',
                }}>
                  <div style={{ width: 0, height: 0, borderStyle: 'solid', borderWidth: '12px 0 12px 22px', borderColor: 'transparent transparent transparent var(--gold)', marginLeft: 4 }} />
                </div>
                <p style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--text-faint)', letterSpacing: '0.2em', textTransform: 'uppercase' }}>
                  Set NEXT_PUBLIC_VSL_VIDEO_URL or NEXT_PUBLIC_VSL_VIMEO_URL
                </p>
              </div>
            )}
          </motion.div>

          {/* Trust bar. social proof + security badges */}
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.8 }}
            style={{
              marginTop: 32,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 20,
              flexWrap: 'wrap',
            }}
          >
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              background: 'rgba(255,255,255,0.06)',
              border: '1px solid rgba(255,255,255,0.1)',
              borderRadius: 20,
              padding: '8px 18px',
            }}>
              <div style={{ width: 7, height: 7, borderRadius: '50%', background: '#4ADE80', boxShadow: '0 0 10px #4ADE80' }} />
              <span style={{ fontFamily: 'var(--font-heading)', fontSize: 13, fontWeight: 600, color: '#FFFFFF', letterSpacing: '0.08em', textTransform: 'uppercase' }}>
                {SOCIAL_PROOF.founderCount} FOUNDERS AUDITED
              </span>
            </div>
            {/* Trust items removed per preference */}
          </motion.div>

          {/* Scroll indicator */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.2, duration: 0.6 }}
            style={{
              position: 'absolute',
              bottom: -60,
              left: '50%',
              transform: 'translateX(-50%)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 6,
            }}
          >
            <div style={{
              fontFamily: 'var(--font-mono)',
              fontSize: 9,
              color: 'var(--text-faint)',
              letterSpacing: '0.25em',
              textTransform: 'uppercase',
            }}>scroll</div>
            <motion.div
              animate={{ y: [0, 6, 0] }}
              transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
              style={{
                width: 1,
                height: 28,
                background: 'linear-gradient(to bottom, var(--border-glow), transparent)',
              }}
            />
          </motion.div>
        </div>
      </section>

      {/* ── STATS ── */}
      <section style={{ padding: '40px 24px 48px' }}>
        <RevealOnScroll>
          <div style={{
            maxWidth: 900,
            margin: '0 auto',
            background: 'var(--glass)',
            border: '1px solid var(--border-glass)',
            borderRadius: 16,
            overflow: 'hidden',
          }}>
            <div className="fa-stats-grid" style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, 1fr)',
              borderBottom: '1px solid var(--border-glass)',
            }}>
              {PROBLEM_STATS.map((s, i) => (
                <div key={i} style={{
                  borderRight: i < 2 ? '1px solid var(--border-glass)' : 'none',
                }}>
                  <StatCounter
                    value={s.value}
                    label={s.label}
                    sublabel={s.sublabel}
                    color={s.color}
                  />
                </div>
              ))}
            </div>
            <div style={{
              padding: '14px 24px',
              display: 'flex',
              justifyContent: 'center',
              gap: 8,
              alignItems: 'center',
            }}>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: 9, color: 'var(--text-faint)', letterSpacing: '0.15em', textTransform: 'uppercase' }}>
                FA Founder Performance Cohort · n=2,847
              </span>
            </div>
          </div>
        </RevealOnScroll>
      </section>

      {/* ── PROBLEM SECTION ── */}
      <section style={{ padding: '40px 24px 48px', maxWidth: 860, margin: '0 auto' }}>
        <RevealOnScroll>
          <div style={{ marginBottom: 48 }}>
            <div className="section-label" style={{ marginBottom: 20 }}>The Pattern</div>
            <h2 data-gsap="section-headline" style={{
              fontFamily: 'var(--font-heading)',
              fontSize: 'clamp(28px, 4.5vw, 52px)',
              fontWeight: 600,
              color: 'var(--text-primary)',
              lineHeight: 1.15,
              marginBottom: 24,
            }}>
              You upgraded the machine.<br />
              <span style={{ color: 'var(--gold)' }}>But you are the engine.</span>
            </h2>
            <p style={{
              fontFamily: 'var(--font-body)',
              fontSize: 16,
              color: 'var(--text-muted)',
              lineHeight: 1.75,
              maxWidth: 640,
            }}>
              Most founders optimize everything around their biology while ignoring the biology itself.
              Better systems. Better team. Better tech stack. And still. the ceiling doesn't move.
              Because the operating system running underneath hasn't been addressed.
            </p>
          </div>
        </RevealOnScroll>

        <RevealOnScroll delay={80}>
          <div className="fa-symptom-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 48 }}>
            {SYMPTOMS.map((s, i) => (
              <div key={i} style={{
                background: 'var(--glass2)',
                border: '1px solid var(--border-glass)',
                borderRadius: 8,
                padding: '14px 18px',
                display: 'flex',
                alignItems: 'flex-start',
                gap: 12,
              }}>
                <span style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: 10,
                  color: 'var(--gold)',
                  flexShrink: 0,
                  marginTop: 2,
                  opacity: 0.7,
                }}>▸</span>
                <span style={{
                  fontFamily: 'var(--font-body)',
                  fontSize: 13,
                  color: 'var(--text-muted)',
                  lineHeight: 1.6,
                }}>
                  {s}
                </span>
              </div>
            ))}
          </div>
        </RevealOnScroll>

        {/* Mid-page CTA — captures visitors already sold by VSL */}
        <RevealOnScroll delay={120}>
          <div style={{ textAlign: 'center', padding: '8px 24px 0', maxWidth: 480, margin: '0 auto' }}>
            <Link href="/quiz" className="btn-gold btn-gold-xl" style={{ display: 'inline-flex', width: '100%', justifyContent: 'center' }}>
              Find Your Biological Bottleneck (60 sec) →
            </Link>
            <p style={{ fontFamily: 'var(--font-mono)', fontSize: 9, color: 'var(--text-faint)', letterSpacing: '0.12em', textTransform: 'uppercase', marginTop: 12 }}>
              60 seconds · Instant results · Free interpretation call included
            </p>
          </div>
        </RevealOnScroll>
      </section>

      {/* ── WHAT THE AUDIT IS ── */}
      <section style={{ padding: '40px 24px 48px', maxWidth: 860, margin: '0 auto' }}>
        <RevealOnScroll>
          <div style={{
            background: 'var(--glass)',
            border: '1px solid var(--border-glass)',
            borderRadius: 16,
            overflow: 'hidden',
          }}>
            {/* Header strip */}
            <div style={{
              background: 'rgba(59,130,246,0.06)',
              borderBottom: '1px solid var(--border-glass)',
              padding: '20px 32px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}>
              <div style={{
                fontFamily: 'var(--font-mono)',
                fontSize: 9,
                color: 'var(--gold)',
                letterSpacing: '0.25em',
                textTransform: 'uppercase',
              }}>
                THE BIOLOGICAL AUDIT
              </div>
              <div style={{
                fontFamily: 'var(--font-heading)',
                fontSize: 22,
                fontWeight: 700,
                color: 'var(--gold)',
              }}>
                $17
              </div>
            </div>

            <div className="fa-audit-inner" style={{ padding: '28px 32px' }}>
              <div style={{
                fontFamily: 'var(--font-heading)',
                fontSize: 'clamp(20px, 3vw, 26px)',
                fontWeight: 600,
                color: 'var(--text-primary)',
                lineHeight: 1.3,
                marginBottom: 20,
                textAlign: 'center',
              }}>
                What you get for $17:
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 10, maxWidth: 520, margin: '0 auto' }}>
                {[
                  { icon: '◈', text: 'Archetype classification across 5 biological patterns', c: 'var(--gold)' },
                  { icon: '◈', text: 'Primary mechanism identified. not symptoms, the upstream driver', c: 'var(--gold)' },
                  { icon: '◈', text: 'Score across 8 biological performance markers', c: 'var(--cyan)' },
                  { icon: '◈', text: 'Pattern-specific protocol ranked by ROI', c: 'var(--cyan)' },
                  { icon: '◈', text: 'Free 20-min interpretation call to review results', c: 'var(--purple)' },
                ].map(({ icon, text, c }, i) => (
                  <div key={i} style={{
                    display: 'flex',
                    gap: 12,
                    alignItems: 'flex-start',
                    padding: '12px 14px',
                    background: 'rgba(0,0,0,0.3)',
                    borderRadius: 8,
                    border: '1px solid var(--border-glass)',
                  }}>
                    <span style={{ color: c, fontSize: 12, flexShrink: 0, marginTop: 1 }}>{icon}</span>
                    <span style={{ fontFamily: 'var(--font-body)', fontSize: 13, color: 'var(--text-body)', lineHeight: 1.55 }}>
                      {text}
                    </span>
                  </div>
                ))}
              </div>

              <div style={{ textAlign: 'center', marginTop: 24 }}>
                <Link href="/quiz" className="btn-gold" style={{ display: 'inline-flex' }}>
                  Start The Audit →
                </Link>
              </div>
            </div>
          </div>
        </RevealOnScroll>
      </section>

      {/* ── FINAL CTA ── */}
      <section style={{ padding: '20px 24px 120px', maxWidth: 680, margin: '0 auto', textAlign: 'center' }}>
        <RevealOnScroll>
          <div style={{ marginBottom: 32 }}>
            <div style={{
              fontFamily: 'var(--font-mono)',
              fontSize: 9,
              color: 'var(--text-faint)',
              letterSpacing: '0.28em',
              textTransform: 'uppercase',
              marginBottom: 20,
            }}>
              // One step
            </div>
            <h2 style={{
              fontFamily: 'var(--font-heading)',
              fontSize: 'clamp(28px, 4.5vw, 48px)',
              fontWeight: 600,
              color: 'var(--text-primary)',
              lineHeight: 1.2,
              marginBottom: 16,
            }}>
              Identify the mechanism.<br />
              <span style={{ color: 'var(--gold)' }}>Build the intervention.</span>
            </h2>
            <p style={{
              fontFamily: 'var(--font-body)',
              fontSize: 15,
              color: 'var(--text-muted)',
              lineHeight: 1.7,
              marginBottom: 36,
            }}>
              60 seconds. Instant results. A free interpretation call to go through them with Garrison directly.
              The audit is where the work starts. everything else builds on what it surfaces.
            </p>
          </div>

          <Link href="/quiz" data-gsap="cta-pulse" className="btn-gold btn-gold-xl" style={{ display: 'inline-flex', marginBottom: 20 }}>
            Find Your Biological Bottleneck (60 sec) →
          </Link>

          {/* Trust strip */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 20,
            marginTop: 24,
            flexWrap: 'wrap',
          }}>
            {[
              '🔒 SSL Encrypted',
              '⚡ Instant Access',
              '↩ 30-Day Guarantee',
              '◈ Private & Confidential',
            ].map((item, i) => (
              <span key={i} style={{
                fontFamily: 'var(--font-mono)',
                fontSize: 9,
                color: 'var(--text-faint)',
                letterSpacing: '0.15em',
                textTransform: 'uppercase',
              }}>
                {item}
              </span>
            ))}
          </div>
        </RevealOnScroll>
      </section>

      {/* FAQ moved to checkout page */}

      {/* ── FOOTER ── */}
      <footer style={{
        borderTop: '1px solid var(--border-glass)',
        padding: '32px 24px',
        textAlign: 'center',
        background: 'rgba(0,0,0,0.8)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 12,
      }}>
        <img src="/fa-logo.jpg" alt="Founder Ascension" style={{ height: 28, width: 'auto', objectFit: 'contain', mixBlendMode: 'lighten', opacity: 0.8 }} />
        <p style={{
          fontFamily: 'var(--font-mono)',
          fontSize: 9,
          color: 'var(--text-faint)',
          letterSpacing: '0.15em',
          textTransform: 'uppercase',
        }}>
          Built for 7-figure+ founders · Private · $17
        </p>
      </footer>

      {/* ── MOBILE RESPONSIVE ── */}
      <style>{`
        /* ── Lander mobile overrides ── */
        @media (max-width: 640px) {

          /* Hero: tighten top padding, smaller eyebrow tracking */
          .fa-hero-inner { padding: 0 16px !important; }
          .fa-hero-eyebrow { letter-spacing: 0.18em !important; font-size: 9px !important; }

          /* VSL section padding */
          .fa-vsl-section { padding: 60px 16px 60px !important; }

          /* Stats block: 1 column stack on very small */
          .fa-stats-grid { grid-template-columns: 1fr !important; }
          .fa-stats-grid > div { border-right: none !important; border-bottom: 1px solid var(--border-glass); }
          .fa-stats-grid > div:last-child { border-bottom: none; }

          /* Symptom grid: 1 column */
          .fa-symptom-grid { grid-template-columns: 1fr !important; }

          /* Audit card inner: stack columns */
          .fa-audit-inner { grid-template-columns: 1fr !important; }
          .fa-audit-header { padding: 16px 20px !important; flex-direction: column !important; gap: 4px !important; }

          /* Mechanism blocks: reduce padding */
          .fa-mechanism-block { padding: 18px 16px !important; gap: 16px !important; }
          .fa-mechanism-num { font-size: 28px !important; min-width: 36px !important; }

          /* Sections: mobile padding */
          section { padding-left: 16px !important; padding-right: 16px !important; }

          /* Scroll indicator: hide on mobile (takes up space) */
          .fa-scroll-indicator { display: none !important; }

          /* CTA inline display block */
          .fa-cta-link { display: flex !important; width: 100% !important; }
        }

        @media (max-width: 390px) {
          .fa-stats-grid { grid-template-columns: 1fr !important; }
        }
        @media (min-width: 641px) {
          .fa-lander-sticky { display: none !important; }
        }
      `}</style>

      {/* ── SOCIAL PROOF TICKER ── */}
      {/* Social proof ticker removed per preference */}
      <LanderExitIntent />

      {/* ── MOBILE STICKY CTA ── */}
      <div
        className="fa-lander-sticky"
        style={{
          position: 'fixed',
          bottom: 0, left: 0, right: 0,
          padding: '12px 16px calc(12px + env(safe-area-inset-bottom, 0px))',
          background: 'linear-gradient(to top, rgba(0,0,0,0.98) 0%, rgba(0,0,0,0.92) 100%)',
          borderTop: '1px solid rgba(59,130,246,0.14)',
          backdropFilter: 'blur(16px)',
          zIndex: 100,
          transform: showStickyCTA ? 'translateY(0)' : 'translateY(110%)',
          transition: 'transform 0.3s ease',
        }}
      >
        <Link
          href={ROUTES.QUIZ}
          className="btn-gold btn-gold-lg"
          style={{ width: '100%', justifyContent: 'center', display: 'flex' }}
        >
          Find My Bottleneck. $17 →
        </Link>
      </div>
    </div>
  )
}
