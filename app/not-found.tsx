import Link from 'next/link'

export default function NotFound() {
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
      {/* Background glow */}
      <div style={{
        position: 'fixed', inset: 0,
        background: 'radial-gradient(ellipse 50% 40% at 50% 50%, rgba(59,130,246,0.03) 0%, transparent 70%)',
        pointerEvents: 'none',
      }} />

      <div style={{
        fontFamily: 'var(--font-mono)',
        fontSize: 10,
        letterSpacing: '0.28em',
        color: 'rgba(59,130,246,0.85)',
        textTransform: 'uppercase',
        position: 'relative', zIndex: 1,
      }}>
        // 404. Page Not Found
      </div>

      <h1 style={{
        fontFamily: 'var(--font-heading)',
        fontSize: 'clamp(28px, 5vw, 48px)',
        fontWeight: 600,
        color: 'var(--text-primary)',
        lineHeight: 1.2,
        maxWidth: 520,
        position: 'relative', zIndex: 1,
      }}>
        This page doesn't exist.
      </h1>

      <p style={{
        fontFamily: 'var(--font-body)',
        fontSize: 15,
        color: 'var(--text-muted)',
        lineHeight: 1.7,
        maxWidth: 400,
        position: 'relative', zIndex: 1,
      }}>
        You may have followed an expired link. Start the audit from the beginning. it takes 60 seconds.
      </p>

      <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', justifyContent: 'center', position: 'relative', zIndex: 1 }}>
        <Link href="/quiz" className="btn-gold" style={{ padding: '14px 28px', fontSize: 14 }}>
          Take The Audit. $17
        </Link>
        <Link href="/" className="btn-ghost">
          Return Home
        </Link>
      </div>
    </div>
  )
}
