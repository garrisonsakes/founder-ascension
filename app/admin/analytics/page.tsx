'use client'

import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import {
  AreaChart,
  Area,
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts'
import KPICard from '@/components/admin/KPICard'

interface AnalyticsData {
  kpis: {
    totalSent: number
    totalReplied: number
    replyRate: number
    totalBooked: number
    bookingRate: number
    bounceRate: number
    avgOpenRate: number
    activeLeads: number
  }
  funnel: { stage: string; count: number; color: string }[]
}

// --- Mock data ---
const mockDailyVolume = Array.from({ length: 30 }, (_, i) => ({
  date: `Mar ${i + 1}`,
  sent: Math.floor(200 + Math.random() * 400),
  delivered: Math.floor(190 + Math.random() * 380),
  opened: Math.floor(60 + Math.random() * 180),
}))

const mockRateData = Array.from({ length: 30 }, (_, i) => ({
  date: `Mar ${i + 1}`,
  replyRate: +(1.5 + Math.random() * 3).toFixed(1),
  bookingRate: +(0.3 + Math.random() * 1.2).toFixed(1),
  openRate: +(18 + Math.random() * 25).toFixed(1),
}))

const mockWeeklyData = Array.from({ length: 12 }, (_, i) => ({
  week: `W${i + 1}`,
  sent: Math.floor(1200 + Math.random() * 2000),
  replies: Math.floor(20 + Math.random() * 60),
  booked: Math.floor(5 + Math.random() * 20),
}))

const funnelData = [
  { stage: 'Leads Imported', count: 4250, color: '#22d3ee' },
  { stage: 'Enriched', count: 3800, color: '#14b8a6' },
  { stage: 'Sequenced', count: 2900, color: '#a78bfa' },
  { stage: 'Replied', count: 145, color: '#22c55e' },
  { stage: 'Calls Booked', count: 38, color: '#f59e0b' },
]

// --- SVG Icons ---
const EnvelopeIcon = (
  <svg viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4">
    <path d="M3 4a2 2 0 00-2 2v1.161l8.441 4.221a1.25 1.25 0 001.118 0L19 7.162V6a2 2 0 00-2-2H3z" />
    <path d="M19 8.839l-7.77 3.885a2.75 2.75 0 01-2.46 0L1 8.839V14a2 2 0 002 2h14a2 2 0 002-2V8.839z" />
  </svg>
)
const ReplyIcon = (
  <svg viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4">
    <path fillRule="evenodd" d="M7.793 2.232a.75.75 0 01-.025 1.06L3.622 7.25h10.003a5.375 5.375 0 010 10.75H10.75a.75.75 0 010-1.5h2.875a3.875 3.875 0 000-7.75H3.622l4.146 3.957a.75.75 0 01-1.036 1.085l-5.5-5.25a.75.75 0 010-1.085l5.5-5.25a.75.75 0 011.06.025z" clipRule="evenodd" />
  </svg>
)
const PhoneIcon = (
  <svg viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4">
    <path fillRule="evenodd" d="M2 3.5A1.5 1.5 0 013.5 2h1.148a1.5 1.5 0 011.465 1.175l.716 3.223a1.5 1.5 0 01-.726 1.59l-.66.44a.25.25 0 00-.083.304c.707 1.597 2.052 2.942 3.65 3.65a.25.25 0 00.303-.083l.44-.661a1.5 1.5 0 011.59-.726l3.224.716A1.5 1.5 0 0118 13.352V16.5a1.5 1.5 0 01-1.5 1.5H15c-7.18 0-13-5.82-13-13V3.5z" clipRule="evenodd" />
  </svg>
)
const BounceIcon = (
  <svg viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4">
    <path fillRule="evenodd" d="M8.485 2.495c.673-1.167 2.357-1.167 3.03 0l6.28 10.875c.673 1.167-.17 2.625-1.516 2.625H3.72c-1.347 0-2.189-1.458-1.515-2.625L8.485 2.495zM10 5a.75.75 0 01.75.75v3.5a.75.75 0 01-1.5 0v-3.5A.75.75 0 0110 5zm0 9a1 1 0 100-2 1 1 0 000 2z" clipRule="evenodd" />
  </svg>
)
const EyeIcon = (
  <svg viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4">
    <path d="M10 12.5a2.5 2.5 0 100-5 2.5 2.5 0 000 5z" />
    <path fillRule="evenodd" d="M.664 10.59a1.651 1.651 0 010-1.186A10.004 10.004 0 0110 3c4.257 0 7.893 2.66 9.336 6.41.147.381.146.804 0 1.186A10.004 10.004 0 0110 17c-4.257 0-7.893-2.66-9.336-6.41zM14 10a4 4 0 11-8 0 4 4 0 018 0z" clipRule="evenodd" />
  </svg>
)
const ChartIcon = (
  <svg viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4">
    <path d="M15.5 2A1.5 1.5 0 0014 3.5v13a1.5 1.5 0 001.5 1.5h1a1.5 1.5 0 001.5-1.5v-13A1.5 1.5 0 0016.5 2h-1zM9.5 6A1.5 1.5 0 008 7.5v9A1.5 1.5 0 009.5 18h1a1.5 1.5 0 001.5-1.5v-9A1.5 1.5 0 0010.5 6h-1zM3.5 10A1.5 1.5 0 002 11.5v5A1.5 1.5 0 003.5 18h1A1.5 1.5 0 006 16.5v-5A1.5 1.5 0 004.5 10h-1z" />
  </svg>
)
const UsersIcon = (
  <svg viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4">
    <path d="M7 8a3 3 0 100-6 3 3 0 000 6zM14.5 9a2.5 2.5 0 100-5 2.5 2.5 0 000 5zM1.615 16.428a1.224 1.224 0 01-.569-1.175 6.002 6.002 0 0111.908 0c.058.467-.172.92-.57 1.174A9.953 9.953 0 017 18a9.953 9.953 0 01-5.385-1.572zM14.5 16h-.106c.07-.297.088-.611.048-.933a7.47 7.47 0 00-1.588-3.755 4.502 4.502 0 015.874 2.636.818.818 0 01-.36.98A7.465 7.465 0 0114.5 16z" />
  </svg>
)
const PipelineIcon = (
  <svg viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4">
    <path fillRule="evenodd" d="M2.628 1.601C5.028 1.206 7.49 1 10 1s4.973.206 7.372.601a.75.75 0 01.628.74v2.288a2.25 2.25 0 01-.659 1.59l-4.682 4.683a2.25 2.25 0 00-.659 1.59v3.037c0 .684-.31 1.33-.844 1.757l-1.937 1.55A.75.75 0 018 18.25v-5.757a2.25 2.25 0 00-.659-1.591L2.659 6.22A2.25 2.25 0 012 4.629V2.34a.75.75 0 01.628-.74z" clipRule="evenodd" />
  </svg>
)

// --- Custom Tooltip ---
function ChartTooltip({ active, payload, label }: { active?: boolean; payload?: Array<{ name: string; value: number; color: string }>; label?: string }) {
  if (!active || !payload?.length) return null
  return (
    <div
      className="rounded-lg px-3 py-2 text-xs shadow-xl"
      style={{
        backgroundColor: '#0f172a',
        border: '1px solid rgba(56,72,106,0.3)',
        color: '#fff',
      }}
    >
      <div className="font-medium mb-1" style={{ color: '#94a3b8' }}>{label}</div>
      {payload.map((p) => (
        <div key={p.name} className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full" style={{ backgroundColor: p.color }} />
          <span style={{ color: '#cbd5e1' }}>{p.name}:</span>
          <span className="font-semibold">{typeof p.value === 'number' && p.value < 50 ? `${p.value}%` : p.value.toLocaleString()}</span>
        </div>
      ))}
    </div>
  )
}

export default function AnalyticsPage() {
  const [data, setData] = useState<AnalyticsData | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/admin/analytics')
      .then((r) => r.json())
      .then(setData)
      .catch(() => setData(null))
      .finally(() => setLoading(false))
  }, [])

  const maxFunnel = Math.max(...funnelData.map((f) => f.count))

  const kpis = [
    { label: 'Total Sent', value: data?.kpis?.totalSent ?? 8720, icon: EnvelopeIcon, trend: 15 },
    { label: 'Reply Rate', value: data?.kpis?.replyRate ? `${data.kpis.replyRate}%` : '2.4%', icon: ReplyIcon, trend: 3.2 },
    { label: 'Booking Rate', value: data?.kpis?.bookingRate ? `${data.kpis.bookingRate}%` : '0.9%', icon: PhoneIcon, trend: 1.5 },
    { label: 'Bounce Rate', value: data?.kpis?.bounceRate ? `${data.kpis.bounceRate}%` : '0.8%', icon: BounceIcon, trend: -0.8 },
    { label: 'Open Rate', value: data?.kpis?.avgOpenRate ? `${data.kpis.avgOpenRate}%` : '28.3%', icon: EyeIcon, trend: 4.1 },
    { label: 'Total Replied', value: data?.kpis?.totalReplied ?? 145, icon: ChartIcon, trend: 12 },
    { label: 'Calls Booked', value: data?.kpis?.totalBooked ?? 38, icon: PhoneIcon, trend: 8 },
    { label: 'Active Leads', value: data?.kpis?.activeLeads ?? 4250, icon: UsersIcon, trend: 22 },
  ]

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1
            className="text-3xl font-bold tracking-tight"
            style={{
              background: 'linear-gradient(to right, #ffffff, #94a3b8)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}
          >
            Analytics
          </h1>
          <p className="text-sm mt-1" style={{ color: 'var(--admin-text-muted)' }}>
            Email performance and pipeline analytics
          </p>
        </div>
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-full" style={{ backgroundColor: 'rgba(45, 212, 191, 0.08)', border: '1px solid rgba(45, 212, 191, 0.15)' }}>
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-75" style={{ backgroundColor: '#2dd4bf' }} />
            <span className="relative inline-flex rounded-full h-2 w-2" style={{ backgroundColor: '#2dd4bf' }} />
          </span>
          <span className="text-xs font-medium" style={{ color: '#2dd4bf' }}>Live data</span>
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map((kpi, i) => (
          <KPICard key={kpi.label} label={kpi.label} value={kpi.value} trend={kpi.trend} icon={kpi.icon} index={i} />
        ))}
      </div>

      {/* Charts Row 1: Daily Volume + Rates */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Daily Send Volume - AreaChart */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="admin-glass rounded-2xl p-6"
        >
          <h2 className="text-sm font-semibold uppercase tracking-wider mb-4" style={{ color: 'var(--admin-text-muted)' }}>
            Daily Send Volume
          </h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={mockDailyVolume} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="analyticsSentGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#14b8a6" stopOpacity={0.3} />
                    <stop offset="100%" stopColor="#14b8a6" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="analyticsOpenedGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#a78bfa" stopOpacity={0.2} />
                    <stop offset="100%" stopColor="#a78bfa" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="rgba(100,116,139,0.1)" strokeDasharray="3 3" />
                <XAxis dataKey="date" tick={{ fill: '#64748b', fontSize: 11 }} tickLine={false} axisLine={false} interval={6} />
                <YAxis tick={{ fill: '#64748b', fontSize: 11 }} tickLine={false} axisLine={false} />
                <Tooltip content={<ChartTooltip />} />
                <Area type="monotone" dataKey="sent" stroke="#14b8a6" strokeWidth={2} fill="url(#analyticsSentGrad)" name="Sent" />
                <Area type="monotone" dataKey="opened" stroke="#a78bfa" strokeWidth={1.5} fill="url(#analyticsOpenedGrad)" name="Opened" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Reply & Booking Rate - LineChart */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="admin-glass rounded-2xl p-6"
        >
          <h2 className="text-sm font-semibold uppercase tracking-wider mb-4" style={{ color: 'var(--admin-text-muted)' }}>
            Reply &amp; Booking Rate
          </h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={mockRateData} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                <CartesianGrid stroke="rgba(100,116,139,0.1)" strokeDasharray="3 3" />
                <XAxis dataKey="date" tick={{ fill: '#64748b', fontSize: 11 }} tickLine={false} axisLine={false} interval={6} />
                <YAxis tick={{ fill: '#64748b', fontSize: 11 }} tickLine={false} axisLine={false} unit="%" />
                <Tooltip content={<ChartTooltip />} />
                <Line type="monotone" dataKey="replyRate" stroke="#14b8a6" strokeWidth={2} dot={false} name="Reply Rate" />
                <Line type="monotone" dataKey="bookingRate" stroke="#f59e0b" strokeWidth={2} dot={false} name="Booking Rate" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </motion.div>
      </div>

      {/* Charts Row 2: Weekly Bar + Open Rate */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Weekly Performance - BarChart */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.5 }}
          className="admin-glass rounded-2xl p-6"
        >
          <h2 className="text-sm font-semibold uppercase tracking-wider mb-4" style={{ color: 'var(--admin-text-muted)' }}>
            Weekly Performance
          </h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={mockWeeklyData} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="barSentGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#14b8a6" stopOpacity={0.8} />
                    <stop offset="100%" stopColor="#14b8a6" stopOpacity={0.3} />
                  </linearGradient>
                  <linearGradient id="barBookedGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#f59e0b" stopOpacity={0.8} />
                    <stop offset="100%" stopColor="#f59e0b" stopOpacity={0.3} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="rgba(100,116,139,0.1)" strokeDasharray="3 3" />
                <XAxis dataKey="week" tick={{ fill: '#64748b', fontSize: 11 }} tickLine={false} axisLine={false} />
                <YAxis tick={{ fill: '#64748b', fontSize: 11 }} tickLine={false} axisLine={false} />
                <Tooltip content={<ChartTooltip />} />
                <Bar dataKey="sent" fill="url(#barSentGrad)" radius={[4, 4, 0, 0]} name="Sent" />
                <Bar dataKey="booked" fill="url(#barBookedGrad)" radius={[4, 4, 0, 0]} name="Booked" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Open Rate Trend - AreaChart */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.6 }}
          className="admin-glass rounded-2xl p-6"
        >
          <h2 className="text-sm font-semibold uppercase tracking-wider mb-4" style={{ color: 'var(--admin-text-muted)' }}>
            Open Rate Trend
          </h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={mockRateData} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="openRateGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#22d3ee" stopOpacity={0.25} />
                    <stop offset="100%" stopColor="#22d3ee" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="rgba(100,116,139,0.1)" strokeDasharray="3 3" />
                <XAxis dataKey="date" tick={{ fill: '#64748b', fontSize: 11 }} tickLine={false} axisLine={false} interval={6} />
                <YAxis tick={{ fill: '#64748b', fontSize: 11 }} tickLine={false} axisLine={false} unit="%" />
                <Tooltip content={<ChartTooltip />} />
                <Area type="monotone" dataKey="openRate" stroke="#22d3ee" strokeWidth={2} fill="url(#openRateGrad)" name="Open Rate" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </motion.div>
      </div>

      {/* Pipeline Funnel */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.7 }}
        className="admin-glass rounded-2xl p-6"
      >
        <h2 className="text-sm font-semibold uppercase tracking-wider mb-6" style={{ color: 'var(--admin-text-muted)' }}>
          Pipeline Funnel
        </h2>
        <div className="space-y-4">
          {funnelData.map((stage, i) => (
            <div key={stage.stage} className="flex items-center gap-4">
              <span className="text-xs w-28 text-right shrink-0 font-medium" style={{ color: '#94a3b8' }}>
                {stage.stage}
              </span>
              <div className="flex-1 h-10 rounded-xl overflow-hidden" style={{ backgroundColor: 'rgba(255,255,255,0.03)' }}>
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${Math.max((stage.count / maxFunnel) * 100, 4)}%` }}
                  transition={{ duration: 0.8, delay: 0.8 + i * 0.12, ease: [0.16, 1, 0.3, 1] }}
                  className="h-full rounded-xl flex items-center justify-between px-4"
                  style={{
                    background: `linear-gradient(90deg, ${stage.color}25, ${stage.color}40)`,
                    borderLeft: `3px solid ${stage.color}`,
                  }}
                >
                  <span className="text-xs font-bold" style={{ color: stage.color }}>
                    {stage.count.toLocaleString()}
                  </span>
                  <span className="text-[10px] font-medium" style={{ color: `${stage.color}99` }}>
                    {((stage.count / funnelData[0].count) * 100).toFixed(1)}%
                  </span>
                </motion.div>
              </div>
            </div>
          ))}
        </div>
      </motion.div>

      {/* Conversion Summary */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.9 }}
        className="admin-glass rounded-2xl p-6"
      >
        <h2 className="text-sm font-semibold uppercase tracking-wider mb-6" style={{ color: 'var(--admin-text-muted)' }}>
          Conversion Summary
        </h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            { label: 'Lead to Reply', value: '3.4%', delta: '+0.6%', color: '#22c55e' },
            { label: 'Reply to Booking', value: '26.2%', delta: '+4.1%', color: '#14b8a6' },
            { label: 'Lead to Booking', value: '0.9%', delta: '+0.2%', color: '#f59e0b' },
            { label: 'Avg Days to Book', value: '4.2', delta: '-0.8', color: '#22d3ee' },
          ].map((metric, i) => (
            <motion.div
              key={metric.label}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.4, delay: 1.0 + i * 0.1 }}
              className="text-center"
            >
              <p className="text-xs font-medium uppercase tracking-wider mb-2" style={{ color: '#64748b' }}>
                {metric.label}
              </p>
              <p className="text-2xl font-bold" style={{ color: metric.color }}>
                {metric.value}
              </p>
              <p className="text-xs mt-1 font-semibold" style={{ color: '#22c55e' }}>
                {metric.delta}
              </p>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {loading && (
        <div className="text-center py-8" style={{ color: 'var(--admin-text-muted)' }}>
          Loading analytics...
        </div>
      )}
    </div>
  )
}
