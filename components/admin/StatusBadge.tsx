'use client'

const COLORS: Record<string, string> = {
  active: '#22c55e', healthy: '#22c55e',
  paused: '#f59e0b', degraded: '#f59e0b',
  draft: '#64748b', new: '#64748b',
  completed: '#3b82f6',
  failed: '#ef4444', bounced: '#ef4444', unhealthy: '#ef4444',
  replied: '#22d3ee',
  booked: '#14b8a6', sequenced: '#a78bfa',
}

export default function StatusBadge({ status }: { status: string }) {
  const c = COLORS[status.toLowerCase()] ?? '#64748b'

  return (
    <span
      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold capitalize tracking-[0.02em]"
      style={{ background: `${c}0d`, border: `1px solid ${c}1a`, color: c }}
    >
      <span className="w-1.5 h-1.5 rounded-full" style={{ background: c }} />
      {status}
    </span>
  )
}
