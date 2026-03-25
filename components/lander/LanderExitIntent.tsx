'use client'

import { useState, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Link from 'next/link'
import { ROUTES } from '@/lib/constants'
import { logStep } from '@/lib/analytics'

export default function LanderExitIntent() {
  const [visible, setVisible] = useState(false)
  const [dismissed, setDismissed] = useState(false)
  const [fired, setFired] = useState(false)

  const handleMouseLeave = useCallback((e: MouseEvent) => {
    if (fired || dismissed) return
    if (e.clientY <= 0) {
      setVisible(true)
      setFired(true)
      logStep('lander_exit_intent_triggered')
    }
  }, [fired, dismissed])

  useEffect(() => {
    if (sessionStorage.getItem('fa_lander_exit_dismissed')) return

    // Wait 15s. ensures user has watched at least part of the VSL
    const timer = setTimeout(() => {
      document.addEventListener('mouseleave', handleMouseLeave)
    }, 15000)

    return () => {
      clearTimeout(timer)
      document.removeEventListener('mouseleave', handleMouseLeave)
    }
  }, [handleMouseLeave])

  const dismiss = () => {
    setVisible(false)
    setDismissed(true)
    sessionStorage.setItem('fa_lander_exit_dismissed', '1')
    logStep('lander_exit_intent_dismissed')
  }

  const handleCTA = () => {
    logStep('lander_exit_intent_cta_click')
    dismiss()
  }

  return (
    <AnimatePresence>
      {visible && (
        <>
          <motion.div
            key="backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={dismiss}
            style={{
              position: 'fixed', inset: 0,
              background: 'rgba(0,0,0,0.7)',
              backdropFilter: 'blur(4px)',
              zIndex: 1000, cursor: 'pointer',
            }}
          />

          <motion.div
            key="modal"
            role="dialog"
            aria-modal="true"
            aria-label="Before you leave"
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
              width: '92%', maxWidth: 520,
              height: 'fit-content',
              maxHeight: '90vh',
              overflowY: 'auto',
              background: 'rgba(10,18,30,0.98)',
              border: '1px solid rgba(59,130,246,0.22)',
              borderRadius: 14,
              padding: 'clamp(24px, 5vw, 44px) clamp(20px, 4vw, 36px)',
              zIndex: 1001,
              outline: 'none',
              textAlign: 'center',
              boxShadow: '0 24px 80px rgba(0,0,0,0.8), 0 0 40px rgba(59,130,246,0.07)',
            }}
          >
            <button
              onClick={dismiss}
              aria-label="Close"
              style={{
                position: 'absolute', top: 14, right: 14,
                background: 'none', border: 'none',
                color: 'var(--text-faint)', fontSize: 18,
                cursor: 'pointer', padding: 4, lineHeight: 1,
              }}
            >✕</button>

            <div style={{ width: 36, height: 2, background: 'var(--gold)', margin: '0 auto 22px', opacity: 0.6 }} />

            <div style={{
              fontFamily: 'var(--font-mono)', fontSize: 9,
              letterSpacing: '0.28em', color: 'var(--gold)',
              textTransform: 'uppercase', marginBottom: 16, opacity: 0.8,
            }}>
              // Before you go
            </div>

            <h2 style={{
              fontFamily: 'var(--font-heading)',
              fontSize: 'clamp(20px, 4vw, 28px)',
              fontWeight: 600,
              color: 'var(--text-primary)',
              lineHeight: 1.22,
              marginBottom: 14,
            }}>
              The pattern running your system<br />
              <span style={{ color: 'var(--gold)' }}>doesn't fix itself.</span>
            </h2>

            <p style={{
              fontFamily: 'var(--font-body)',
              fontSize: 14,
              color: 'var(--text-muted)',
              lineHeight: 1.72,
              maxWidth: 380,
              margin: '0 auto 20px',
            }}>
              60 seconds. $17. The biological audit that tells you exactly what's capping your output
              and what to do about it. Faster than your next coffee order.
            </p>

            <div style={{
              background: 'rgba(59,130,246,0.05)',
              border: '1px solid rgba(59,130,246,0.12)',
              borderRadius: 8, padding: '10px 16px',
              fontFamily: 'var(--font-mono)', fontSize: 10,
              color: 'var(--gold)', letterSpacing: '0.1em',
              textTransform: 'uppercase', marginBottom: 24,
            }}>
              30-Day Money-Back · Zero Risk · $17
            </div>

            <Link
              href={ROUTES.QUIZ}
              className="btn-gold btn-gold-lg"
              style={{ display: 'block', textAlign: 'center', marginBottom: 14 }}
              onClick={handleCTA}
            >
              START THE 60-SECOND AUDIT · $17
            </Link>

            <button
              onClick={dismiss}
              style={{
                fontFamily: 'var(--font-mono)', fontSize: 10,
                color: 'var(--text-faint)', background: 'none',
                border: 'none', letterSpacing: '0.12em',
                textTransform: 'uppercase', cursor: 'pointer',
                padding: '8px 0',
              }}
            >
              No thanks, I'll figure it out myself
            </button>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
