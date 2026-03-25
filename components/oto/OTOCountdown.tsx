'use client'

import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

const SESSION_KEY = 'fa_oto_deadline'
const DURATION_MINUTES = 20

function getDeadline(): number {
  if (typeof window === 'undefined') return 0
  const stored = sessionStorage.getItem(SESSION_KEY)
  if (stored) {
    const t = parseInt(stored, 10)
    if (!isNaN(t) && t > Date.now()) return t
  }
  const deadline = Date.now() + DURATION_MINUTES * 60 * 1000
  sessionStorage.setItem(SESSION_KEY, deadline.toString())
  return deadline
}

export default function OTOCountdown() {
  const [timeLeft, setTimeLeft] = useState<{ m: number; s: number } | null>(null)
  const [urgent, setUrgent] = useState(false)

  useEffect(() => {
    const deadline = getDeadline()
    if (!deadline) return

    let id: ReturnType<typeof setInterval>

    const tick = () => {
      const remaining = deadline - Date.now()
      if (remaining <= 0) {
        setTimeLeft({ m: 0, s: 0 })
        setUrgent(true)
        clearInterval(id) // Stop ticking after expiry
        return
      }
      const m = Math.floor(remaining / 60000)
      const s = Math.floor((remaining % 60000) / 1000)
      setTimeLeft({ m, s })
      setUrgent(remaining < 5 * 60 * 1000)  // Under 5 min. go red
    }

    tick()
    id = setInterval(tick, 1000)
    return () => clearInterval(id)
  }, [])

  if (!timeLeft) return null

  const color = urgent ? '#FF7070' : 'var(--gold)'
  const bg = urgent ? 'rgba(255,60,60,0.1)' : 'var(--gold-dim)'
  const border = urgent ? 'rgba(255,60,60,0.25)' : 'var(--gold-border)'

  return (
    <div role="timer" aria-live="off" aria-label={`${timeLeft.m}:${timeLeft.s.toString().padStart(2, '0')} remaining`} style={{
      display: 'flex',
      alignItems: 'center',
      gap: 12,
      background: bg,
      border: `1px solid ${border}`,
      borderRadius: 6,
      padding: '8px 16px',
      transition: 'background 0.4s, border-color 0.4s',
    }}>
      <span style={{
        fontFamily: 'var(--font-mono)',
        fontSize: 9,
        color,
        letterSpacing: '0.22em',
        textTransform: 'uppercase',
        transition: 'color 0.4s',
      }}>
        {urgent ? '⚠ Offer expires in' : 'Offer expires in'}
      </span>
      <AnimatePresence mode="wait">
        <motion.span
          key={`${timeLeft.m}:${timeLeft.s}`}
          initial={{ opacity: 0.4, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.15 }}
          style={{
            fontFamily: 'var(--font-heading)',
            fontSize: 18,
            fontWeight: 700,
            color,
            letterSpacing: '0.04em',
            minWidth: 52,
            display: 'inline-block',
            transition: 'color 0.4s',
          }}
        >
          {String(timeLeft.m).padStart(2, '0')}:{String(timeLeft.s).padStart(2, '0')}
        </motion.span>
      </AnimatePresence>
    </div>
  )
}
