'use client'

// No framer-motion — pure CSS transitions, zero SSR issues

interface Props {
  label: string
  value: number | string
  format?: 'number' | 'percent'
  trend?: number
  color?: string
  icon: React.ReactNode
  index?: number
}

function formatValue(value: number | string, format: string): string {
  if (typeof value === 'string') return value
  if (format === 'percent') return `${value.toFixed(1)}%`
  if (value >= 1000) return Math.round(value).toLocaleString()
  return Math.round(value).toString()
}

export default function KPICard({ label, value, format = 'number', trend, color = '#14b8a6', icon, index = 0 }: Props) {
  return (
    <div
      className="relative rounded-2xl p-6 bg-[#0c111d] border border-slate-400/[0.06] transition-all duration-200 hover:-translate-y-px hover:shadow-[0_4px_24px_-4px_rgba(0,0,0,0.3),0_0_0_1px_rgba(20,184,166,0.08)] overflow-hidden"
    >
      {/* Label row */}
      <div className="flex items-center gap-2.5">
        <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ background: `${color}14` }}>
          <div className="w-3.5 h-3.5" style={{ color, opacity: 0.8 }}>{icon}</div>
        </div>
        <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-600">
          {label}
        </span>
      </div>

      {/* Value + trend */}
      <div className="flex items-end justify-between mt-4">
        <div className="text-[28px] font-bold tracking-[-0.02em] leading-none" style={{ color }}>
          {formatValue(value, format)}
        </div>
        {trend !== undefined && (
          <div className={`flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold ${
            trend >= 0 ? 'bg-green-500/[0.08] text-green-500' : 'bg-red-500/[0.08] text-red-500'
          }`}>
            <svg width="8" height="8" viewBox="0 0 8 8" fill="currentColor" className={trend < 0 ? 'rotate-180' : ''}>
              <path d="M4 1l3 4H1l3-4z" />
            </svg>
            {trend >= 0 ? '+' : ''}{trend}%
          </div>
        )}
      </div>

      {/* Bottom accent line */}
      <div className="absolute bottom-0 inset-x-0 h-0.5 opacity-20" style={{ background: `linear-gradient(90deg, ${color}, transparent)` }} />
    </div>
  )
}
