'use client'

import { useState, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { logStep } from '@/lib/analytics'

export default function CheckoutExitIntent() {
  const [visible, setVisible] = useState(false)
  const [dismissed, setDismissed] = useState(false)
  const [fired, setFired] = useState(false)
  const [archetypeName, setArchetypeName] = useState('')

  useEffect(() => {
    if (sessionStorage.getItem('fa_checkout_exit_dismissed')) return
    const winner = sessionStorage.getItem('fa_quiz_winner') ||
      (() => {
        try { return JSON.parse(sessionStorage.getItem('fa_quiz_session') || '{}')?.winner } catch { return null }
      })()
    if (winner) {
      const names: Record<string, string> = {
        DD: 'Depleted Driver', FO: 'Foggy Operator',
        HHP: 'Hollow High Performer', TA: 'Toxic Accumulator', RO: 'Recovering Optimizer',
      }
      setArchetypeName(names[winner] || '')
    }
  }, [])

  const handleMouseLeave = useCallback((e: MouseEvent) => {
    if (fired || dismissed) return
    if (e.clientY <= 0) {
      setVisible(true)
      setFired(true)
      logStep('checkout_exit_intent_triggered')
    }
  }, [fired, dismissed])

  useEffect(() => {
    if (sessionStorage.getItem('fa_checkout_exit_dismissed')) return

    // Only activate after 12s. buyer must have shown purchase intent
    const timer = setTimeout(() => {
      document.addEventListener('mouseleave', handleMouseLeave)
    }, 12000)

    return () => {
      clearTimeout(timer)
      document.removeEventListener('mouseleave', handleMouseLeave)
    }
  }, [handleMouseLeave])

  const dismiss = () => {
    setVisible(false)
    setDismissed(true)
    sessionStorage.setItem('fa_checkout_exit_dismissed', '1')
    logStep('checkout_exit_intent_dismissed')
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
              background: 'rgba(0,0,0,0.72)',
              backdropFilter: 'blur(6px)',
              zIndex: 1000,
              cursor: 'pointer',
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
            transition={{ duration: 0.28, ease: 'easeOut' }}
            style={{
              position: 'fixed',
              top: 0, left: 0, right: 0, bottom: 0,
              margin: 'auto',
              width: '92%', maxWidth: 540,
              height: 'fit-content',
              maxHeight: '90vh',
              overflowY: 'auto',
              background: 'rgba(10,18,30,0.98)',
              border: '1px solid rgba(59,130,246,0.22)',
              borderRadius: 14,
              padding: 'clamp(24px, 5vw, 44px) clamp(20px, 4vw, 40px)',
              zIndex: 1001,
              outline: 'none',
              textAlign: 'center',
              boxShadow: '0 28px 80px rgba(0,0,0,0.85), 0 0 48px rgba(59,130,246,0.06)',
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

            {/* Gold rule */}
            <div style={{ width: 36, height: 2, background: 'var(--gold)', margin: '0 auto 22px', opacity: 0.6 }} />

            {/* Eyebrow */}
            <div style={{
              fontFamily: 'var(--font-mono)', fontSize: 9,
              letterSpacing: '0.28em', color: 'var(--gold)',
              textTransform: 'uppercase', marginBottom: 16, opacity: 0.8,
            }}>
              // Your {archetypeName || 'biological'} profile is one step away
            </div>

            {/* Headline */}
            <h2 style={{
              fontFamily: 'var(--font-heading)',
              fontSize: 'clamp(20px, 4vw, 28px)',
              fontWeight: 600,
              color: 'var(--text-primary)',
              lineHeight: 1.2,
              marginBottom: 12,
            }}>
              You identified the pattern.<br />
              <span style={{ color: 'var(--gold)' }}>Don't leave without the map.</span>
            </h2>

            <p style={{
              fontFamily: 'var(--font-body)',
              fontSize: 14,
              color: 'var(--text-muted)',
              lineHeight: 1.72,
              maxWidth: 400,
              margin: '0 auto 28px',
            }}>
              The quiz surfaced your biological bottleneck. The $17 audit tells you exactly what it is, why it's happening,
              and what reverses it. Most founders who leave this page don't come back.
            </p>

            {/* Guarantee line */}
            <div style={{
              background: 'rgba(59,130,246,0.06)',
              border: '1px solid rgba(59,130,246,0.12)',
              borderRadius: 8,
              padding: '10px 16px',
              fontFamily: 'var(--font-mono)',
              fontSize: 10,
              color: 'var(--gold-bright)',
              letterSpacing: '0.1em',
              textTransform: 'uppercase',
              marginBottom: 24,
            }}>
              🛡 30-Day Money-Back Guarantee · Zero Risk
            </div>

            {/* Dismiss link */}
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
              No thanks, I'll leave without my results
            </button>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
