'use client'

import { useState, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Link from 'next/link'
import { ROUTES } from '@/lib/constants'
import { logStep } from '@/lib/analytics'

const ARCHETYPE_EXIT_COPY: Record<string, string> = {
  DD: 'The HPA axis pattern driving your 2pm crash doesn\'t pause because you closed a tab. The cortisol cascade compounds monthly.',
  FO: 'The acetylcholine depletion behind your brain fog is progressive. The cognitive gap you noticed? It widens, not stabilizes.',
  HHP: 'The SHBG binding your free testosterone doesn\'t stop because you navigated away. The drive suppression deepens every month.',
  TA: 'The environmental load your audit flagged accumulates silently. Testing sooner means less reversal needed.',
  RO: 'Your protocol plateau has a specific cause. Leaving without naming it means another month of diminishing returns.',
}

export default function ExitIntentOverlay({ archetypeKey }: { archetypeKey?: string }) {
  const [visible, setVisible] = useState(false)
  const [dismissed, setDismissed] = useState(false)
  const [fired, setFired] = useState(false)

  const handleMouseLeave = useCallback((e: MouseEvent) => {
    if (fired || dismissed) return
    if (e.clientY <= 0) {
      setVisible(true)
      setFired(true)
      logStep('exit_intent_triggered', { page: 'gate' })
    }
  }, [fired, dismissed])

  useEffect(() => {
    // Don't show if already dismissed this session
    if (sessionStorage.getItem('fa_exit_dismissed')) return

    const timer = setTimeout(() => {
      document.addEventListener('mouseleave', handleMouseLeave)
    }, 8000) // Wait 8s before activating exit intent

    return () => {
      clearTimeout(timer)
      document.removeEventListener('mouseleave', handleMouseLeave)
    }
  }, [handleMouseLeave])

  const dismiss = () => {
    setVisible(false)
    setDismissed(true)
    sessionStorage.setItem('fa_exit_dismissed', '1')
    logStep('exit_intent_dismissed')
  }

  const handleCTA = () => {
    logStep('exit_intent_cta_click')
    dismiss()
  }

  return (
    <AnimatePresence>
      {visible && (
        <>
          {/* Backdrop */}
          <motion.div
            key="backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={dismiss}
            style={{
              position: 'fixed',
              inset: 0,
              background: 'rgba(0,0,0,0.7)',
              backdropFilter: 'blur(4px)',
              zIndex: 1000,
              cursor: 'pointer',
            }}
          />

          {/* Modal */}
          <motion.div
            key="modal"
            role="dialog"
            aria-modal="true"
            aria-label="Before you go"
            onKeyDown={(e) => { if (e.key === 'Escape') dismiss() }}
            tabIndex={-1}
            ref={(el) => el?.focus()}
            initial={{ opacity: 0, y: -20, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12, scale: 0.97 }}
            transition={{ duration: 0.25, ease: 'easeOut' }}
            style={{
              position: 'fixed',
              top: 0, left: 0, right: 0, bottom: 0,
              margin: 'auto',
              width: '92%',
              maxWidth: 520,
              height: 'fit-content',
              maxHeight: '90vh',
              overflowY: 'auto',
              background: 'rgba(12,20,32,0.98)',
              border: '1px solid rgba(59,130,246,0.2)',
              borderRadius: 14,
              padding: 'clamp(24px, 5vw, 40px) clamp(20px, 4vw, 36px)',
              zIndex: 1001,
              textAlign: 'center',
              boxShadow: '0 24px 80px rgba(0,0,0,0.8), 0 0 40px rgba(59,130,246,0.08)',
              outline: 'none',
            }}
          >
            {/* Close */}
            <button
              onClick={dismiss}
              style={{
                position: 'absolute',
                top: 16, right: 16,
                background: 'none',
                border: 'none',
                color: 'var(--text-faint)',
                fontSize: 18,
                cursor: 'pointer',
                lineHeight: 1,
                padding: 4,
              }}
              aria-label="Close"
            >
              ✕
            </button>

            {/* Gold line */}
            <div style={{
              width: 40,
              height: 2,
              background: 'var(--gold)',
              margin: '0 auto 24px',
              opacity: 0.7,
            }} />

            {/* Eyebrow */}
            <div style={{
              fontFamily: 'var(--font-mono)',
              fontSize: 9,
              letterSpacing: '0.28em',
              color: 'var(--gold)',
              textTransform: 'uppercase',
              marginBottom: 18,
              opacity: 0.8,
            }}>
              // Wait. your results are still here
            </div>

            {/* Headline */}
            <h2 style={{
              fontFamily: 'var(--font-heading)',
              fontSize: 'clamp(22px, 4vw, 30px)',
              fontWeight: 600,
              color: 'var(--text-primary)',
              lineHeight: 1.25,
              marginBottom: 14,
            }}>
              Your biological profile is locked<br />
              <span style={{ color: 'var(--gold)' }}>behind $17.</span>
            </h2>

            <p style={{
              fontFamily: 'var(--font-body)',
              fontSize: 14,
              color: 'var(--text-muted)',
              lineHeight: 1.7,
              marginBottom: 28,
              maxWidth: 380,
              margin: '0 auto 28px',
            }}>
              {archetypeKey && ARCHETYPE_EXIT_COPY[archetypeKey]
                ? ARCHETYPE_EXIT_COPY[archetypeKey]
                : "Most founders who leave don't come back. The pattern running your system right now will still be there — it just won't have a name."
              }{' '}$17 gives you the map.
            </p>

            {/* CTA */}
            <Link
              href={ROUTES.CHECKOUT}
              className="btn-gold btn-gold-xl"
              style={{ display: 'block', textAlign: 'center', marginBottom: 14 }}
              onClick={handleCTA}
            >
              🔓 Unlock My Full Profile. $17
            </Link>

            <button
              onClick={dismiss}
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: 10,
                color: 'var(--text-faint)',
                background: 'none',
                border: 'none',
                letterSpacing: '0.12em',
                textTransform: 'uppercase',
                cursor: 'pointer',
                padding: '8px 0',
              }}
            >
              No thanks, I'll close this
            </button>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
