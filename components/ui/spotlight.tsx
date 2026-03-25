'use client'

import { useRef, useState, useCallback, useEffect } from 'react'
import { motion, useSpring, useTransform } from 'framer-motion'
import { cn } from '@/lib/utils'

interface SpotlightProps {
  className?: string
  size?: number
  color?: string
}

/**
 * ibelick-style mouse-following spotlight.
 * Attach inside any `position: relative; overflow: hidden` container.
 * The spotlight follows the cursor over the parent element.
 */
export function Spotlight({
  className,
  size = 320,
  color = 'rgba(59,130,246,0.12)',
}: SpotlightProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [isHovered, setIsHovered] = useState(false)
  const [parent, setParent] = useState<HTMLElement| null>(null)

  const mouseX = useSpring(0, { bounce: 0 })
  const mouseY = useSpring(0, { bounce: 0 })

  const left = useTransform(mouseX, x => `${x - size / 2}px`)
  const top  = useTransform(mouseY, y => `${y - size / 2}px`)

  useEffect(() => {
    if (containerRef.current) {
      const p = containerRef.current.parentElement
      if (p) {
        p.style.position = 'relative'
        p.style.overflow = 'hidden'
        setParent(p)
      }
    }
  }, [])

  // Cache rect on mouseenter. avoids getBoundingClientRect on every mousemove
  const rectRef = useRef<DOMRect| null>(null)

  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (!parent || !rectRef.current) return
    mouseX.set(e.clientX - rectRef.current.left)
    mouseY.set(e.clientY - rectRef.current.top)
  }, [mouseX, mouseY, parent])

  useEffect(() => {
    if (!parent) return
    const enter = () => { rectRef.current = parent.getBoundingClientRect(); setIsHovered(true) }
    const leave = () => setIsHovered(false)
    parent.addEventListener('pointermove', handleMouseMove as EventListener)
    parent.addEventListener('pointerenter', enter)
    parent.addEventListener('pointerleave', leave)
    return () => {
      parent.removeEventListener('pointermove', handleMouseMove as EventListener)
      parent.removeEventListener('pointerenter', enter)
      parent.removeEventListener('pointerleave', leave)
    }
  }, [parent, handleMouseMove])

  return (
    <motion.div
      ref={containerRef}
      className={cn('pointer-events-none absolute rounded-full blur-2xl transition-opacity duration-300', className)}
      style={{
        width: size,
        height: size,
        left,
        top,
        background: `radial-gradient(circle at center, ${color}, transparent 70%)`,
        opacity: isHovered ? 1 : 0,
      }}
    />
  )
}

/**
 * Aceternity-style static spotlight SVG beam. decorative, no interaction.
 * Use in page hero backgrounds.
 */
export function SpotlightBeam({ className, fill = 'rgba(59,130,246,0.18)' }: { className?: string; fill?: string }) {
  return (
    <svg
      className={cn('pointer-events-none absolute z-0 h-[169%] w-[138%] opacity-0 animate-[spotlight_2s_ease_0.75s_1_forwards]', className)}
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 3787 2842"
      fill="none"
    >
      <g filter="url(#fa-spotlight-filter)">
        <ellipse
          cx="1924.71"
          cy="273.501"
          rx="1924.71"
          ry="273.501"
          transform="matrix(-0.822377 -0.568943 -0.568943 0.822377 3631.88 2291.09)"
          fill={fill}
          fillOpacity="0.21"
        />
      </g>
      <defs>
        <filter
          id="fa-spotlight-filter"
          x="0.860352" y="0.838989"
          width="3785.16" height="2840.26"
          filterUnits="userSpaceOnUse"
          colorInterpolationFilters="sRGB"
        >
          <feFlood floodOpacity="0" result="BackgroundImageFix" />
          <feBlend mode="normal" in="SourceGraphic" in2="BackgroundImageFix" result="shape" />
          <feGaussianBlur stdDeviation="151" result="effect1_foregroundBlur" />
        </filter>
      </defs>
    </svg>
  )
}
