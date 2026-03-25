'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { loadSession } from '@/lib/scoring'
import { ARCHETYPES } from '@/lib/archetypes'
import { ROUTES } from '@/lib/constants'
import { pixelGateView } from '@/lib/pixel'
import { logStep, captureAttribution } from '@/lib/analytics'

const BASE_STATUS_LINES = [
  'Calibrating biological scoring model...',
  null,  // archetype-specific line injected at runtime
  'Cross-referencing performance cohort data...',
  'Mapping cognitive load signature...',
  'Pattern identified.',
  'Generating your biological performance profile...',
]

const ARCHETYPE_SCAN_LINE: Record<string, string> = {
  DD:  'Analyzing archetype pattern: HPA axis markers...',
  FO:  'Analyzing archetype pattern: neurological performance markers...',
  HHP: 'Analyzing archetype pattern: androgen utilization markers...',
  TA:  'Analyzing archetype pattern: environmental load signature...',
  RO:  'Analyzing archetype pattern: protocol optimization gaps...',
}

export default function ProcessingPage() {
  const router = useRouter()
  const [progress, setProgress] = useState(0)
  const [lineIndex, setLineIndex] = useState(0)
  const [displayText, setDisplayText] = useState('')
  const [charIndex, setCharIndex] = useState(0)
  const [archetypeName, setArchetypeName] = useState('')
  const [archetypeTagline, setArchetypeTagline] = useState('')
  const [statusLines, setStatusLines] = useState<string[]>(BASE_STATUS_LINES.map(l => l ?? 'Analyzing archetype pattern...'))

  useEffect(() => {
    captureAttribution()
    const session = loadSession()

    // Guard: no winner → back to quiz
    if (!session?.winner) {
      router.replace(ROUTES.QUIZ)
      return
    }

    const archetype = ARCHETYPES[session.winner]
    setArchetypeName(archetype.name)
    setArchetypeTagline(archetype.tagline)
    // Inject archetype-specific scan line
    setStatusLines(BASE_STATUS_LINES.map(l => l === null ? (ARCHETYPE_SCAN_LINE[session.winner!] ?? 'Analyzing archetype pattern...') : l))

    logStep('processing_start', { archetype: session.winner })

    // Gold progress bar: 0 → 100% over 1500ms via rAF
    const start = performance.now()
    const duration = 3500
    let raf: number

    const tick = (now: number) => {
      const pct = Math.min(((now - start) / duration) * 100, 100)
      setProgress(pct)

      if (pct < 100) {
        raf = requestAnimationFrame(tick)
      } else {
        // Fire pixel + log + route
        pixelGateView(session.winner!)
        logStep('processing_complete', { archetype: session.winner, gate: archetype.slug })

        const gateRoute = ROUTES.GATE(archetype.slug)
        setTimeout(() => router.push(gateRoute), 500)
      }
    }

    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Typewriter for status lines
  useEffect(() => {
    if (lineIndex >= statusLines.length) return
    const line = statusLines[lineIndex]

    if (charIndex < line.length) {
      const t = setTimeout(() => {
        setDisplayText(prev => prev + line[charIndex])
        setCharIndex(c => c + 1)
      }, 28)
      return () => clearTimeout(t)
    }

    const t = setTimeout(() => {
      setLineIndex(l => l + 1)
      setDisplayText('')
      setCharIndex(0)
    }, 160)
    return () => clearTimeout(t)
  }, [lineIndex, charIndex, statusLines])

  return (
    <div style={{
      minHeight: '100vh',
      background: 'var(--base)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      flexDirection: 'column',
      gap: 48,
      padding: 24,
    }}>

      {/* Radial background */}
      <div style={{
        position: 'fixed', inset: 0,
        background: 'radial-gradient(ellipse 50% 50% at 50% 50%, rgba(59,130,246,0.04) 0%, transparent 70%)',
        pointerEvents: 'none',
      }} />

      {/* 3D Scanning orb */}
      <div style={{ position: 'relative', width: 120, height: 120 }}>
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 3, repeat: Infinity, ease: 'linear' }}
          style={{
            position: 'absolute', inset: 0, borderRadius: '50%',
            border: '1px solid rgba(59,130,246,0.25)', borderTopColor: 'var(--gold)',
          }}
        />
        <motion.div
          animate={{ rotate: -360 }}
          transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
          style={{
            position: 'absolute', inset: 16, borderRadius: '50%',
            border: '1px solid rgba(0,200,255,0.15)', borderBottomColor: 'var(--cyan)',
          }}
        />
        <motion.div
          animate={{ rotate: 180 }}
          transition={{ duration: 4, repeat: Infinity, ease: 'linear' }}
          style={{
            position: 'absolute', inset: 30, borderRadius: '50%',
            border: '1px dashed rgba(59,130,246,0.12)',
          }}
        />
        <motion.div
          animate={{ scale: [1, 1.1, 1] }}
          transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
          style={{
            position: 'absolute', inset: 42, borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(59,130,246,0.45), rgba(59,130,246,0.05))',
            boxShadow: '0 0 24px rgba(59,130,246,0.35)',
          }}
        />
      </div>

      {/* Text block */}
      <div style={{ textAlign: 'center', maxWidth: 480, position: 'relative', zIndex: 1 }}>
        <div style={{
          fontFamily: 'var(--font-mono)', fontSize: 10, letterSpacing: '0.28em',
          color: 'var(--gold)', textTransform: 'uppercase', marginBottom: 20, opacity: 0.8,
        }}>
          // Analyzing your biological performance profile
        </div>

        <div style={{
          fontFamily: 'var(--font-mono)', fontSize: 13, color: 'var(--text-muted)',
          letterSpacing: '0.03em', minHeight: 22, marginBottom: 32,
        }}>
          {displayText}
          <motion.span
            animate={{ opacity: [1, 0] }}
            transition={{ duration: 0.5, repeat: Infinity }}
            style={{
              display: 'inline-block', width: 2, height: 14,
              background: 'var(--gold)', marginLeft: 2, verticalAlign: 'middle',
            }}
          />
        </div>

        <div className="progress-track" style={{ height: 4, maxWidth: 320, margin: '0 auto' }}>
          <div className="progress-fill" style={{ width: `${progress}%`, height: '100%' }} />
        </div>

        {archetypeName && progress > 85 && (
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.45, ease: 'easeOut' }}
            style={{ marginTop: 32 }}
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.1, duration: 0.3 }}
              style={{
                fontFamily: 'var(--font-mono)', fontSize: 9,
                color: 'var(--text-faint)', letterSpacing: '0.28em',
                textTransform: 'uppercase', marginBottom: 10,
              }}
            >
              // Archetype Identified
            </motion.div>
            <motion.div
              initial={{ opacity: 0, letterSpacing: '0.5em' }}
              animate={{ opacity: 1, letterSpacing: '0.04em' }}
              transition={{ delay: 0.15, duration: 0.5, ease: 'easeOut' }}
              style={{
                fontFamily: 'var(--font-heading)',
                fontSize: 'clamp(22px, 5vw, 32px)',
                color: 'var(--gold)', fontWeight: 700,
                marginBottom: 8,
                textShadow: '0 0 32px rgba(59,130,246,0.5)',
              }}
            >
              {archetypeName}
            </motion.div>
            {archetypeTagline && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.28, duration: 0.35 }}
                style={{
                  fontFamily: 'var(--font-mono)', fontSize: 10,
                  color: 'var(--text-faint)', letterSpacing: '0.18em',
                  textTransform: 'uppercase', marginBottom: 12,
                }}
              >
                {archetypeTagline}
              </motion.div>
            )}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.35, duration: 0.4 }}
              style={{
                fontFamily: 'var(--font-mono)', fontSize: 10,
                color: 'var(--text-faint)', letterSpacing: '0.16em',
                textTransform: 'uppercase',
              }}
            >
              Preparing your profile →
            </motion.div>
          </motion.div>
        )}
      </div>
    </div>
  )
}
