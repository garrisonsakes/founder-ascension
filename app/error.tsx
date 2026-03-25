'use client'

import { useEffect } from 'react'
import Link from 'next/link'

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error('[error boundary]', error)
  }, [error])

  return (
    <div style={{
      minHeight: '100vh',
      background: 'var(--base)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      flexDirection: 'column',
      gap: 24,
      padding: 24,
      textAlign: 'center',
    }}>
      <div style={{
        fontFamily: 'var(--font-mono)',
        fontSize: 10,
        letterSpacing: '0.28em',
        color: '#FF7070',
        textTransform: 'uppercase',
        marginBottom: 8,
      }}>
        ERROR
      </div>
      <h1 style={{
        fontFamily: 'var(--font-heading)',
        fontSize: 'clamp(24px, 4vw, 36px)',
        fontWeight: 600,
        color: 'var(--text-primary)',
        lineHeight: 1.2,
        maxWidth: 480,
      }}>
        Something went wrong on our end.
      </h1>
      <p style={{
        fontFamily: 'var(--font-body)',
        fontSize: 14,
        color: 'var(--text-muted)',
        lineHeight: 1.7,
        maxWidth: 400,
      }}>
        Your progress is saved. Try again below. if the issue persists, reply to your receipt email.
      </p>
      <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', justifyContent: 'center' }}>
        <button
          onClick={reset}
          className="btn-gold"
          style={{ padding: '14px 28px', fontSize: 14 }}
        >
          Try Again
        </button>
        <Link href="/" className="btn-ghost">
          Return Home
        </Link>
      </div>
    </div>
  )
}
