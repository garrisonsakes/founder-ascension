'use client'

import { Suspense, lazy, type CSSProperties } from 'react'

const Spline = lazy(() => import('@splinetool/react-spline'))

interface SplineSceneProps {
  scene: string
  className?: string
  style?: CSSProperties
}

/**
 * SplineScene. lazy-loaded Spline 3D embed with Suspense fallback.
 *
 * Usage (set NEXT_PUBLIC_SPLINE_HERO_URL env var to your Spline scene URL):
 *   <SplineScene scene={process.env.NEXT_PUBLIC_SPLINE_HERO_URL || ''} />
 *
 * Falls back to null if scene URL is not provided.
 */
export function SplineScene({ scene, className, style }: SplineSceneProps) {
  if (!scene) return null

  return (
    <Suspense fallback={<SplineFallback />}>
      <Spline scene={scene} className={className} style={style} />
    </Suspense>
  )
}

function SplineFallback() {
  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <div style={{
        width: 48,
        height: 48,
        borderRadius: '50%',
        border: '1px solid rgba(59,130,246,0.3)',
        borderTopColor: 'var(--gold)',
        animation: 'spin 1s linear infinite',
      }} />
    </div>
  )
}
