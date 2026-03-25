'use client'

import { useRef, useEffect, type ReactNode } from 'react'
import type React from 'react'

interface Props {
  children: ReactNode
  className?: string
  tilt?: boolean
  accent?: 'bump' | 'oto1' | 'oto2' | 'down' | 'none'
  style?: React.CSSProperties
}

export default function GlassCard({ children, className = '', tilt = false, accent = 'none', style }: Props) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!tilt) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const el = ref.current
    if (!el) return

    // Cache rect on enter. getBoundingClientRect is expensive on every mousemove
    let rect = el.getBoundingClientRect()
    let rafId: number

    const onEnter = () => { rect = el.getBoundingClientRect() }

    const onMove = (e: MouseEvent) => {
      cancelAnimationFrame(rafId)
      rafId = requestAnimationFrame(() => {
        const cx = rect.left + rect.width / 2
        const cy = rect.top + rect.height / 2
        const dx = (e.clientX - cx) / (rect.width / 2)
        const dy = (e.clientY - cy) / (rect.height / 2)
        el.style.transform = `perspective(800px) rotateX(${-dy * 3}deg) rotateY(${dx * 3}deg)`
      })
    }
    const onLeave = () => {
      cancelAnimationFrame(rafId)
      el.style.transform = 'perspective(800px) rotateX(0deg) rotateY(0deg)'
    }

    el.addEventListener('mouseenter', onEnter)
    el.addEventListener('mousemove', onMove)
    el.addEventListener('mouseleave', onLeave)
    return () => {
      cancelAnimationFrame(rafId)
      el.removeEventListener('mouseenter', onEnter)
      el.removeEventListener('mousemove', onMove)
      el.removeEventListener('mouseleave', onLeave)
    }
  }, [tilt])

  const accentClass = accent !== 'none' ? `card-${accent}` : ''

  return (
    <div
      ref={ref}
      className={`glass-card ${accentClass} ${className}`}
      style={{ transition: 'transform 0.15s ease, border-color 0.3s', ...style }}
    >
      {children}
    </div>
  )
}
