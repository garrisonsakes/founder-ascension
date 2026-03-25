'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

interface Testimonial {
  quote: string
  name: string
  title: string
  archetype?: string
}

const TESTIMONIALS: Testimonial[] = [
  {
    quote: "I've spent $40K on longevity clinics. This $17 audit told me more about what's actually driving my fatigue than any of them.",
    name: 'Marcus T.',
    title: 'CEO, $12M SaaS',
    archetype: 'Depleted Driver',
  },
  {
    quote: 'The archetype breakdown was uncomfortably accurate. I showed it to my wife and she said "this is exactly what I\'ve been telling you."',
    name: 'David R.',
    title: 'Founder, $8M Agency',
    archetype: 'Foggy Operator',
  },
  {
    quote: "I was skeptical of a $17 quiz. Then I read the hormone section and realized my doctor has been looking at the wrong markers for 3 years.",
    name: 'James K.',
    title: 'Partner, PE Fund',
    archetype: 'Hollow High-Performer',
  },
  {
    quote: "Garrison's framework changed how I think about performance entirely. The metabolic layer insight alone was worth 10x.",
    name: 'Ryan S.',
    title: 'Founder, $22M DTC',
    archetype: 'Toxic Accumulator',
  },
  {
    quote: 'I booked the call expecting a sales pitch. Instead he walked me through my cortisol pattern and gave me a 3-step protocol I started that week.',
    name: 'Chris M.',
    title: 'CEO, $6M B2B',
    archetype: 'Recovering Optimizer',
  },
  {
    quote: 'My HRV went from 28 to 54 in 8 weeks following the protocol mapped to my archetype. My team noticed the difference before I did.',
    name: 'Alex P.',
    title: 'CTO, Series B',
    archetype: 'Depleted Driver',
  },
]

interface Props {
  autoPlay?: boolean
  interval?: number
}

export default function TestimonialSlider({ autoPlay = true, interval = 5000 }: Props) {
  const [current, setCurrent] = useState(0)
  const [direction, setDirection] = useState(1)
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)

  const next = useCallback(() => {
    setDirection(1)
    setCurrent(prev => (prev + 1) % TESTIMONIALS.length)
  }, [])

  const prev = useCallback(() => {
    setDirection(-1)
    setCurrent(prev => (prev - 1 + TESTIMONIALS.length) % TESTIMONIALS.length)
  }, [])

  useEffect(() => {
    if (!autoPlay) return
    timerRef.current = setInterval(() => {
      if (!document.hidden) next()
    }, interval)
    return () => { if (timerRef.current) clearInterval(timerRef.current) }
  }, [autoPlay, interval, next])

  const t = TESTIMONIALS[current]

  const variants = {
    enter: (d: number) => ({ x: d > 0 ? 80 : -80, opacity: 0 }),
    center: { x: 0, opacity: 1 },
    exit: (d: number) => ({ x: d > 0 ? -80 : 80, opacity: 0 }),
  }

  return (
    <div style={{ position: 'relative', maxWidth: 640, margin: '0 auto' }}>
      {/* Card */}
      <div style={{
        background: 'rgba(15, 25, 45, 0.5)',
        backdropFilter: 'blur(12px)',
        WebkitBackdropFilter: 'blur(12px)',
        border: '1px solid rgba(99, 102, 241, 0.15)',
        borderRadius: 14,
        padding: '36px 32px 28px',
        minHeight: 200,
        position: 'relative',
        overflow: 'hidden',
      }}>
        <AnimatePresence mode="wait" custom={direction}>
          <motion.div
            key={current}
            custom={direction}
            variants={variants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: 0.35, ease: 'easeOut' }}
          >
            {/* Stars */}
            <div style={{ marginBottom: 16, display: 'flex', gap: 3 }}>
              {[...Array(5)].map((_, i) => (
                <svg key={i} width="16" height="16" viewBox="0 0 24 24" fill="#A78BFA">
                  <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                </svg>
              ))}
            </div>

            {/* Quote */}
            <p style={{
              fontFamily: 'var(--font-body)',
              fontSize: 15,
              lineHeight: 1.7,
              color: 'rgba(255,255,255,0.88)',
              marginBottom: 20,
              fontStyle: 'italic',
            }}>
              &ldquo;{t.quote}&rdquo;
            </p>

            {/* Attribution */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <div style={{
                width: 36, height: 36,
                borderRadius: '50%',
                background: 'linear-gradient(135deg, #7C3AED, #4F46E5)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontFamily: 'var(--font-heading)',
                fontSize: 14,
                fontWeight: 700,
                color: '#fff',
              }}>
                {t.name[0]}
              </div>
              <div>
                <div style={{
                  fontFamily: 'var(--font-heading)',
                  fontSize: 13,
                  fontWeight: 600,
                  color: '#fff',
                  lineHeight: 1.3,
                }}>
                  {t.name}
                </div>
                <div style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: 10,
                  letterSpacing: '0.12em',
                  color: 'rgba(255,255,255,0.45)',
                  textTransform: 'uppercase',
                }}>
                  {t.title}{t.archetype ? ` · ${t.archetype}` : ''}
                </div>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Navigation dots */}
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        gap: 8,
        marginTop: 16,
      }}>
        {TESTIMONIALS.map((_, i) => (
          <button
            key={i}
            onClick={() => { setDirection(i > current ? 1 : -1); setCurrent(i) }}
            style={{
              width: i === current ? 24 : 8,
              height: 8,
              borderRadius: 4,
              background: i === current ? '#7C3AED' : 'rgba(255,255,255,0.2)',
              border: 'none',
              cursor: 'pointer',
              transition: 'all 0.3s ease',
              padding: 0,
            }}
            aria-label={`Testimonial ${i + 1}`}
          />
        ))}
      </div>

      {/* Arrow buttons */}
      <button
        onClick={prev}
        aria-label="Previous testimonial"
        style={{
          position: 'absolute',
          left: -44,
          top: '50%',
          transform: 'translateY(-50%)',
          background: 'rgba(255,255,255,0.06)',
          border: '1px solid rgba(255,255,255,0.1)',
          borderRadius: '50%',
          width: 32, height: 32,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          cursor: 'pointer',
          color: 'rgba(255,255,255,0.5)',
          fontSize: 14,
          transition: 'all 0.2s',
        }}
      >
        ‹
      </button>
      <button
        onClick={next}
        aria-label="Next testimonial"
        style={{
          position: 'absolute',
          right: -44,
          top: '50%',
          transform: 'translateY(-50%)',
          background: 'rgba(255,255,255,0.06)',
          border: '1px solid rgba(255,255,255,0.1)',
          borderRadius: '50%',
          width: 32, height: 32,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          cursor: 'pointer',
          color: 'rgba(255,255,255,0.5)',
          fontSize: 14,
          transition: 'all 0.2s',
        }}
      >
        ›
      </button>
    </div>
  )
}
