'use client'

import { useState, useEffect, useRef } from 'react'
import { motion } from 'framer-motion'

const DURATION_HOURS = 24

function getDeadline(): number {
  const key = 'fa_gate_deadline'
  if (typeof window === 'undefined') return Date.now() + DURATION_HOURS * 3600 * 1000
  const stored = sessionStorage.getItem(key)
  if (stored) {
    const t = parseInt(stored, 10)
    if (!isNaN(t) && t > Date.now()) return t
  }
  const deadline = Date.now() + DURATION_HOURS * 3600 * 1000
  sessionStorage.setItem(key, deadline.toString())
  return deadline
}

function formatTime(ms: number) {
  const total = Math.max(0, Math.floor(ms / 1000))
  const h = Math.floor(total / 3600)
  const m = Math.floor((total % 3600) / 60)
  const s = total % 60
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

export default function GateUrgencyStrip() {
  const [timeLeft, setTimeLeft] = useState('')
  const [urgent, setUrgent] = useState(false)
  const deadlineRef = useRef<number>(0)

  useEffect(() => {
    deadlineRef.current = getDeadline()

    const tick = () => {
      const remaining = deadlineRef.current - Date.now()
      setTimeLeft(formatTime(remaining))
      setUrgent(remaining < 3600 * 1000) // under 1 hour = urgent
    }

    tick()
    const id = setInterval(tick, 1000)
    return () => clearInterval(id)
  }, [])

  if (!timeLeft) return null

  return (
    <motion.div
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 1.5 }}
      style={{
        background: urgent
          ? 'rgba(255,60,60,0.08)'
          : 'rgba(59,130,246,0.06)',
        borderBottom: `1px solid ${urgent ? 'rgba(255,60,60,0.15)' : 'rgba(59,130,246,0.12)'}`,
        padding: '10px 24px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 16,
        flexWrap: 'wrap',
      }}
    >
      <span style={{
        fontFamily: 'var(--font-mono)',
        fontSize: 9,
        letterSpacing: '0.22em',
        color: urgent ? '#FF7070' : 'var(--gold)',
        textTransform: 'uppercase',
        opacity: 0.9,
      }}>
        ⚡ Your audit results expire in
      </span>

      <span
        style={{
          fontFamily: 'var(--font-mono)',
          fontSize: 13,
          fontWeight: 600,
          color: urgent ? '#FF7070' : 'var(--gold)',
          letterSpacing: '0.1em',
          transition: 'color 0.4s',
          minWidth: 72,
          display: 'inline-block',
          textAlign: 'center',
        }}
      >
        {timeLeft}
      </span>

      <span style={{
        fontFamily: 'var(--font-mono)',
        fontSize: 9,
        color: 'var(--text-faint)',
        letterSpacing: '0.15em',
        textTransform: 'uppercase',
      }}>
        · Unlock now or results are gone
      </span>
    </motion.div>
  )
}
