'use client'

import { useState, useRef } from 'react'
import { motion } from 'framer-motion'

interface NativeVideoProps {
  src: string
  poster?: string
  /** Aspect ratio. defaults to 16/9 */
  aspectRatio?: number
  autoPlay?: boolean
  muted?: boolean
  loop?: boolean
  style?: React.CSSProperties
  className?: string
}

/**
 * NativeVideo. self-hosted video player component.
 *
 * Works with any direct video URL:
 *   - Vercel Blob: https://xxx.public.blob.vercel-storage.com/vsl.mp4
 *   - Cloudflare R2: https://r2.yourdomain.com/vsl.mp4
 *   - AWS S3 / CloudFront: https://cdn.yourdomain.com/vsl.mp4
 *   - Local public/: /vsl.mp4 (dev only. too large for Vercel builds)
 *
 * Upload to Vercel Blob:
 *   npx vercel blob upload ./vsl-pre-audit.mp4
 *   → paste the returned URL into NEXT_PUBLIC_VSL_VIDEO_URL
 */
export default function NativeVideo({
  src,
  poster,
  aspectRatio = 16 / 9,
  autoPlay = false,
  muted = false,
  loop = false,
  style,
  className,
}: NativeVideoProps) {
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)
  const videoRef = useRef<HTMLVideoElement>(null)

  const paddingTop = `${(1 / aspectRatio) * 100}%`

  if (error) {
    return (
      <div style={{
        position: 'relative',
        paddingTop,
        background: 'rgba(15,30,50,0.6)',
        border: '1px solid var(--border-glass)',
        borderRadius: 12,
        ...style,
      }} className={className}>
        <div style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 12,
        }}>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--text-faint)', letterSpacing: '0.15em', textTransform: 'uppercase' }}>
            // Video unavailable
          </div>
        </div>
      </div>
    )
  }

  return (
    <div
      style={{
        position: 'relative',
        paddingTop,
        background: 'var(--void)',
        borderRadius: 12,
        overflow: 'hidden',
        ...style,
      }}
      className={className}
    >
      {/* Loading skeleton */}
      {loading && (
        <motion.div
          style={{
            position: 'absolute',
            inset: 0,
            background: 'rgba(15,30,50,0.6)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 2,
          }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 }}>
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 1.2, repeat: Infinity, ease: 'linear' }}
              style={{
                width: 36,
                height: 36,
                borderRadius: '50%',
                border: '2px solid rgba(59,130,246,0.2)',
                borderTopColor: 'var(--gold)',
              }}
            />
            <span style={{
              fontFamily: 'var(--font-mono)',
              fontSize: 9,
              color: 'var(--text-faint)',
              letterSpacing: '0.2em',
              textTransform: 'uppercase',
            }}>
              Loading
            </span>
          </div>
        </motion.div>
      )}

      <video
        ref={videoRef}
        src={src}
        poster={poster}
        controls
        autoPlay={autoPlay}
        muted={muted}
        loop={loop}
        playsInline
        preload="metadata"
        onCanPlay={() => setLoading(false)}
        onError={() => { setLoading(false); setError(true) }}
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          borderRadius: 12,
        }}
      />
    </div>
  )
}
