'use client'

import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

const NAMES = ['Michael R.', 'James T.', 'David K.', 'Alex M.', 'Chris P.', 'Ryan S.', 'Tyler W.', 'Jordan H.', 'Marcus B.', 'Nathan C.', 'Daniel F.', 'Ethan L.']
const ARCHETYPES = ['Depleted Driver', 'Foggy Operator', 'Hollow High Performer', 'Toxic Accumulator', 'Recovering Optimizer']
const ACTIONS = [
  'just unlocked their biological profile',
  'just started their audit results',
  'just booked an interpretation session',
  'just accessed The Bloodwork Decoder',
]
const LOCATIONS = ['Austin, TX', 'New York, NY', 'Miami, FL', 'San Francisco, CA', 'Chicago, IL', 'Denver, CO', 'Nashville, TN', 'Los Angeles, CA', 'Seattle, WA', 'Dallas, TX']

function randomItem<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)]
}

function generateNotification() {
  return {
    id: Math.random().toString(36).slice(2),
    name: randomItem(NAMES),
    archetype: randomItem(ARCHETYPES),
    action: randomItem(ACTIONS),
    location: randomItem(LOCATIONS),
    time: `${Math.floor(Math.random() * 8) + 1}m ago`,
  }
}

interface Props {
  position?: 'bottom-left' | 'bottom-right'
  delay?: number // ms before first notification
  interval?: number // ms between notifications
}

export default function SocialProofTicker({
  position = 'bottom-left',
  delay = 12000,
  interval = 22000,
}: Props) {
  const [notification, setNotification] = useState<ReturnType<typeof generateNotification>| null>(null)
  const [visible, setVisible] = useState(false)
  const visibilityTimer = useRef<ReturnType<typeof setTimeout>| null>(null)
  const intervalRef = useRef<ReturnType<typeof setInterval>| null>(null)

  const showNext = () => {
    if (document.hidden) return // Don't fire when tab is hidden
    setNotification(generateNotification())
    setVisible(true)

    // Auto-hide after 5.5 seconds
    if (visibilityTimer.current) clearTimeout(visibilityTimer.current)
    visibilityTimer.current = setTimeout(() => setVisible(false), 5500)
  }

  useEffect(() => {
    const firstTimer = setTimeout(() => {
      showNext()
      intervalRef.current = setInterval(showNext, interval)
    }, delay)

    return () => {
      clearTimeout(firstTimer)
      if (intervalRef.current) clearInterval(intervalRef.current)
      if (visibilityTimer.current) clearTimeout(visibilityTimer.current)
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const positionStyle: React.CSSProperties = position === 'bottom-left'
    ? { bottom: 'calc(24px + env(safe-area-inset-bottom, 0px))', left: 24 }
    : { bottom: 'calc(24px + env(safe-area-inset-bottom, 0px))', right: 24 }

  return (
    <div
      style={{
        position: 'fixed',
        ...positionStyle,
        zIndex: 400,
        pointerEvents: 'none',
      }}
    >
      <AnimatePresence>
        {visible && notification && (
          <motion.div
            key={notification.id}
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.97 }}
            transition={{ duration: 0.3, ease: 'easeOut' }}
            style={{
              background: 'rgba(10,18,30,0.96)',
              border: '1px solid rgba(59,130,246,0.18)',
              borderRadius: 10,
              padding: '12px 16px',
              display: 'flex',
              alignItems: 'flex-start',
              gap: 12,
              maxWidth: 300,
              boxShadow: '0 8px 32px rgba(0,0,0,0.5)',
            }}
          >
            {/* Avatar dot */}
            <div style={{
              width: 32,
              height: 32,
              borderRadius: '50%',
              background: 'radial-gradient(circle, rgba(59,130,246,0.35), rgba(59,130,246,0.06))',
              border: '1px solid rgba(59,130,246,0.25)',
              flexShrink: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 13,
            }}>
              👤
            </div>

            <div>
              <div style={{
                fontFamily: 'var(--font-body)',
                fontSize: 12,
                fontWeight: 500,
                color: 'var(--text-primary)',
                marginBottom: 2,
              }}>
                <strong>{notification.name}</strong> from {notification.location}
              </div>
              <div style={{
                fontFamily: 'var(--font-body)',
                fontSize: 12,
                color: 'var(--text-muted)',
                lineHeight: 1.4,
              }}>
                {notification.action}
              </div>
              <div style={{
                fontFamily: 'var(--font-mono)',
                fontSize: 9,
                color: 'var(--gold)',
                letterSpacing: '0.12em',
                marginTop: 4,
                opacity: 0.7,
              }}>
                {notification.archetype} · {notification.time}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
