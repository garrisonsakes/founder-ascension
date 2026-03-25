'use client'

import React from 'react'
import { cn } from '@/lib/utils'

/**
 * LiquidGlassButton. 21st.dev liquid glass effect adapted for FA dark/gold design system.
 *
 * Uses SVG feTurbulence + feDisplacementMap to create a fluid glass distortion
 * over the page background. The gold variant matches the FA design token exactly.
 *
 * Usage:
 *   <LiquidGlassButton onClick={...}>Unlock My Profile →</LiquidGlassButton>
 *   <LiquidGlassButton variant="cyan" size="lg">Add Bloodwork Decoder</LiquidGlassButton>
 */

type LiquidVariant = 'gold' | 'cyan' | 'purple' | 'ghost'
type LiquidSize = 'sm' | 'default' | 'lg' | 'xl'

interface LiquidGlassButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: LiquidVariant
  size?: LiquidSize
  asLink?: boolean
  href?: string
}

const variantStyles: Record<LiquidVariant, { glow: string; text: string; border: string; shadow: string }> = {
  gold: {
    glow: 'rgba(59,130,246,0.25)',
    text: '#3B82F6',
    border: 'rgba(59,130,246,0.35)',
    shadow: '0 0 30px rgba(59,130,246,0.2), inset 0 1px 0 rgba(59,130,246,0.3)',
  },
  cyan: {
    glow: 'rgba(0,200,255,0.2)',
    text: '#00C8FF',
    border: 'rgba(0,200,255,0.3)',
    shadow: '0 0 30px rgba(0,200,255,0.15), inset 0 1px 0 rgba(0,200,255,0.25)',
  },
  purple: {
    glow: 'rgba(155,89,255,0.2)',
    text: '#9B59FF',
    border: 'rgba(155,89,255,0.3)',
    shadow: '0 0 30px rgba(155,89,255,0.15), inset 0 1px 0 rgba(155,89,255,0.25)',
  },
  ghost: {
    glow: 'rgba(255,255,255,0.06)',
    text: 'rgba(240,235,224,0.7)',
    border: 'rgba(255,255,255,0.1)',
    shadow: 'inset 0 1px 0 rgba(255,255,255,0.1)',
  },
}

const sizeStyles: Record<LiquidSize, string> = {
  sm: 'px-4 py-2 text-xs',
  default: 'px-6 py-3 text-sm',
  lg: 'px-8 py-4 text-base',
  xl: 'px-10 py-5 text-lg',
}

// Unique filter ID per render to prevent SVG filter collisions
let filterIdCounter = 0

export function LiquidGlassButton({
  children,
  className,
  variant = 'gold',
  size = 'default',
  disabled,
  ...props
}: LiquidGlassButtonProps) {
  const filterId = React.useRef(`lg-filter-${++filterIdCounter}`)
  const v = variantStyles[variant]

  return (
    <>
      {/* Hidden SVG filter. renders once, invisible */}
      <svg className="absolute" style={{ width: 0, height: 0, position: 'absolute', overflow: 'hidden' }} aria-hidden>
        <defs>
          <filter id={filterId.current} x="0%" y="0%" width="100%" height="100%" colorInterpolationFilters="sRGB">
            <feTurbulence type="fractalNoise" baseFrequency="0.065 0.065" numOctaves="1" seed="2" result="noise" />
            <feGaussianBlur in="noise" stdDeviation="1.5" result="blurredNoise" />
            <feDisplacementMap in="SourceGraphic" in2="blurredNoise" scale="12" xChannelSelector="R" yChannelSelector="B" result="displaced" />
            <feGaussianBlur in="displaced" stdDeviation="2" result="finalBlur" />
            <feComposite in="finalBlur" in2="finalBlur" operator="over" />
          </filter>
        </defs>
      </svg>

      <button
        className={cn(
          'relative inline-flex items-center justify-center gap-2',
          'rounded-full font-medium cursor-pointer',
          'transition-all duration-300',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2',
          'disabled:pointer-events-none disabled:opacity-40',
          sizeStyles[size],
          className
        )}
        disabled={disabled}
        style={{
          color: v.text,
          border: `1px solid ${v.border}`,
          boxShadow: v.shadow,
          fontFamily: 'var(--font-body)',
          letterSpacing: '0.04em',
          background: 'transparent',
        }}
        {...props}
      >
        {/* Glass distortion layer. sits behind text */}
        <div
          className="absolute inset-0 rounded-full"
          style={{
            backdropFilter: `url("#${filterId.current}") blur(8px)`,
            WebkitBackdropFilter: `url("#${filterId.current}") blur(8px)`,
            background: `radial-gradient(ellipse at 50% 0%, ${v.glow}, transparent 70%)`,
          }}
        />

        {/* Shine overlay. top edge highlight */}
        <div
          className="absolute inset-0 rounded-full pointer-events-none"
          style={{
            background: 'linear-gradient(to bottom, rgba(255,255,255,0.08) 0%, transparent 50%)',
          }}
        />

        {/* Content */}
        <span className="relative z-10">{children}</span>
      </button>
    </>
  )
}
