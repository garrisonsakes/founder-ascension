export default function Loading() {
  return (
    <div style={{
      minHeight: '100vh',
      background: 'var(--base)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      flexDirection: 'column',
      gap: 20,
    }}>
      {/* Spinning gold ring */}
      <div style={{
        width: 40,
        height: 40,
        borderRadius: '50%',
        border: '1px solid rgba(59,130,246,0.2)',
        borderTopColor: '#C9A84C',
        animation: 'spin 0.8s linear infinite',
      }} />
      <span style={{
        fontFamily: 'var(--font-mono)',
        fontSize: 10,
        color: 'rgba(59,130,246,0.85)',
        letterSpacing: '0.22em',
        textTransform: 'uppercase',
      }}>
        Loading...
      </span>
      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to   { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  )
}
