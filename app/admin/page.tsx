'use client'
// @ts-nocheck
// Admin dashboard — not part of public funnel
import {
  AreaChart, Area, LineChart, Line, XAxis, YAxis,
  CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts'
import KPICard from '@/components/admin/KPICard'

// ── Deterministic mock data ─────────────────────────────────────────────────
function seed(n: number) { const x = Math.sin(n) * 10000; return x - Math.floor(x) }

const sendData = Array.from({ length: 30 }, (_, i) => ({
  date: `Mar ${i + 1}`,
  sent: Math.floor(200 + seed(i * 7 + 1) * 400),
  opened: Math.floor(80 + seed(i * 7 + 2) * 200),
}))

const rateData = Array.from({ length: 30 }, (_, i) => ({
  date: `Mar ${i + 1}`,
  reply: +(1.5 + seed(i * 7 + 3) * 3).toFixed(1),
  booking: +(0.3 + seed(i * 7 + 4) * 1.2).toFixed(1),
}))

const funnel = [
  { stage: 'Leads Imported', count: 4250, color: '#22d3ee' },
  { stage: 'Enriched', count: 3800, color: '#14b8a6' },
  { stage: 'Sequenced', count: 2900, color: '#a78bfa' },
  { stage: 'Replied', count: 145, color: '#22c55e' },
  { stage: 'Calls Booked', count: 38, color: '#f59e0b' },
]
const funnelMax = funnel[0].count

const activity = [
  { t: '2m ago', e: 'Sequence "Peri-Aware Founders" sent 48 emails', c: '#14b8a6' },
  { t: '15m ago', e: 'Positive reply from Dr. Sarah Chen', c: '#22c55e' },
  { t: '32m ago', e: 'Call booked: Lisa Park — Mar 25, 2:00 PM', c: '#f59e0b' },
  { t: '1h ago', e: '120 leads enriched via Apollo', c: '#a78bfa' },
  { t: '2h ago', e: 'Bounce detected: 3 invalid addresses', c: '#ef4444' },
]

// ── Icons (SVG) ─────────────────────────────────────────────────────────────
const I = {
  mail: <svg viewBox="0 0 20 20" fill="currentColor"><path d="M3 4a2 2 0 00-2 2v1.161l8.441 4.221a1.25 1.25 0 001.118 0L19 7.162V6a2 2 0 00-2-2H3z"/><path d="M19 8.839l-7.77 3.885a2.75 2.75 0 01-2.46 0L1 8.839V14a2 2 0 002 2h14a2 2 0 002-2V8.839z"/></svg>,
  reply: <svg viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M7.793 2.232a.75.75 0 01-.025 1.06L3.622 7.25h10.003a5.375 5.375 0 010 10.75H10.75a.75.75 0 010-1.5h2.875a3.875 3.875 0 000-7.75H3.622l4.146 3.957a.75.75 0 11-1.036 1.085l-5.5-5.25a.75.75 0 010-1.085l5.5-5.25a.75.75 0 011.06.025z" clipRule="evenodd"/></svg>,
  phone: <svg viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M2 3.5A1.5 1.5 0 013.5 2h1.148a1.5 1.5 0 011.465 1.175l.716 3.223a1.5 1.5 0 01-.726 1.59l-.66.44a.25.25 0 00-.083.304c.707 1.597 2.052 2.942 3.65 3.65a.25.25 0 00.303-.083l.44-.661a1.5 1.5 0 011.59-.726l3.224.716A1.5 1.5 0 0118 13.352V16.5a1.5 1.5 0 01-1.5 1.5H15c-7.18 0-13-5.82-13-13V3.5z" clipRule="evenodd"/></svg>,
  play: <svg viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M2 10a8 8 0 1116 0 8 8 0 01-16 0zm6.39-2.908a.75.75 0 01.766.027l3.5 2.25a.75.75 0 010 1.262l-3.5 2.25A.75.75 0 018 12.25v-4.5a.75.75 0 01.39-.658z" clipRule="evenodd"/></svg>,
  chart: <svg viewBox="0 0 20 20" fill="currentColor"><path d="M15.5 2A1.5 1.5 0 0014 3.5v13a1.5 1.5 0 001.5 1.5h1a1.5 1.5 0 001.5-1.5v-13A1.5 1.5 0 0016.5 2h-1zM9.5 6A1.5 1.5 0 008 7.5v9A1.5 1.5 0 009.5 18h1a1.5 1.5 0 001.5-1.5v-9A1.5 1.5 0 0010.5 6h-1zM3.5 10A1.5 1.5 0 002 11.5v5A1.5 1.5 0 003.5 18h1A1.5 1.5 0 006 16.5v-5A1.5 1.5 0 004.5 10h-1z"/></svg>,
  warn: <svg viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M8.485 2.495c.673-1.167 2.357-1.167 3.03 0l6.28 10.875c.673 1.167-.17 2.625-1.516 2.625H3.72c-1.347 0-2.189-1.458-1.515-2.625L8.485 2.495zM10 5a.75.75 0 01.75.75v3.5a.75.75 0 01-1.5 0v-3.5A.75.75 0 0110 5zm0 9a1 1 0 100-2 1 1 0 000 2z" clipRule="evenodd"/></svg>,
  funnel: <svg viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M2.628 1.601C5.028 1.206 7.49 1 10 1s4.973.206 7.372.601a.75.75 0 01.628.74v2.288a2.25 2.25 0 01-.659 1.59l-4.682 4.683a2.25 2.25 0 00-.659 1.59v3.037c0 .684-.31 1.33-.844 1.757l-1.937 1.55A.75.75 0 018 18.25v-5.757a2.25 2.25 0 00-.659-1.591L2.659 6.22A2.25 2.25 0 012 4.629V2.34a.75.75 0 01.628-.74z" clipRule="evenodd"/></svg>,
}

// ── Tooltip ─────────────────────────────────────────────────────────────────
function Tip({ active, payload, label }: { active?: boolean; payload?: Array<{ name: string; value: number; color: string }>; label?: string }) {
  if (!active || !payload?.length) return null
  return (
    <div className="rounded-xl px-3.5 py-2.5 bg-gray-900 border border-slate-700/25 shadow-[0_8px_32px_rgba(0,0,0,0.4)]">
      <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-slate-500 mb-1.5">{label}</p>
      {payload.map(p => (
        <div key={p.name} className="flex items-center gap-2 text-[13px]">
          <span className="w-2 h-2 rounded-full" style={{ background: p.color }} />
          <span className="text-slate-400">{p.name}</span>
          <span className="font-semibold text-slate-100 ml-auto">{p.value < 20 ? `${p.value}%` : p.value.toLocaleString()}</span>
        </div>
      ))}
    </div>
  )
}

// ── Page ─────────────────────────────────────────────────────────────────────
export default function AdminDashboard() {
  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-[28px] font-bold tracking-[-0.03em] text-slate-50">Dashboard</h1>
          <p className="text-sm text-slate-500 mt-1">Outbound email engine overview</p>
        </div>
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-teal-500/[0.06] border border-teal-500/10">
          <span className="relative flex h-2 w-2">
            <span className="absolute inset-0 rounded-full bg-teal-400 animate-ping opacity-75" />
            <span className="relative rounded-full h-2 w-2 bg-teal-400" />
          </span>
          <span className="text-[11px] font-semibold text-teal-400">Live</span>
        </div>
      </div>

      {/* Primary KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        <KPICard label="Emails Today" value={347} trend={12} icon={I.mail} index={0} />
        <KPICard label="Reply Rate" value={2.4} format="percent" trend={3.2} color="#22d3ee" icon={I.reply} index={1} />
        <KPICard label="Calls Booked" value={12} trend={5} color="#f59e0b" icon={I.phone} index={2} />
        <KPICard label="Active Sequences" value={4} color="#a78bfa" icon={I.play} index={3} />
      </div>

      {/* Secondary KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        <KPICard label="Emails This Week" value={2140} trend={8} icon={I.mail} index={4} />
        <KPICard label="Emails This Month" value={8720} trend={15} icon={I.chart} index={5} />
        <KPICard label="Bounce Rate" value={0.8} format="percent" trend={-1.5} color="#ef4444" icon={I.warn} index={6} />
        <KPICard label="Pipeline Leads" value={4250} trend={22} color="#22d3ee" icon={I.funnel} index={7} />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-2xl p-6 bg-[#0c111d] border border-slate-400/[0.06]">
          <h2 className="text-[13px] font-semibold uppercase tracking-[0.06em] text-slate-500 mb-5">Send Volume</h2>
          <div className="h-[280px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={sendData} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="tealG" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#14b8a6" stopOpacity={0.15} />
                    <stop offset="95%" stopColor="#14b8a6" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="cyanG" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#22d3ee" stopOpacity={0.1} />
                    <stop offset="95%" stopColor="#22d3ee" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="rgba(51,65,85,0.12)" strokeDasharray="3 6" vertical={false} />
                <XAxis dataKey="date" tick={{ fill: '#475569', fontSize: 11, fontWeight: 500 }} tickLine={false} axisLine={false} interval={6} />
                <YAxis tick={{ fill: '#475569', fontSize: 11, fontWeight: 500 }} tickLine={false} axisLine={false} width={40} />
                <Tooltip content={<Tip />} />
                <Area type="monotone" dataKey="sent" stroke="#14b8a6" strokeWidth={2} fill="url(#tealG)" dot={false} name="Sent" />
                <Area type="monotone" dataKey="opened" stroke="#22d3ee" strokeWidth={1.5} fill="url(#cyanG)" dot={false} name="Opened" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl p-6 bg-[#0c111d] border border-slate-400/[0.06]">
          <h2 className="text-[13px] font-semibold uppercase tracking-[0.06em] text-slate-500 mb-5">Reply & Booking Rate</h2>
          <div className="h-[280px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={rateData} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
                <CartesianGrid stroke="rgba(51,65,85,0.12)" strokeDasharray="3 6" vertical={false} />
                <XAxis dataKey="date" tick={{ fill: '#475569', fontSize: 11, fontWeight: 500 }} tickLine={false} axisLine={false} interval={6} />
                <YAxis tick={{ fill: '#475569', fontSize: 11, fontWeight: 500 }} tickLine={false} axisLine={false} width={40} unit="%" />
                <Tooltip content={<Tip />} />
                <Line type="monotone" dataKey="reply" stroke="#14b8a6" strokeWidth={2} dot={false} name="Reply Rate" />
                <Line type="monotone" dataKey="booking" stroke="#f59e0b" strokeWidth={2} dot={false} name="Booking Rate" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Pipeline Funnel */}
      <div className="rounded-2xl p-6 bg-[#0c111d] border border-slate-400/[0.06]">
        <h2 className="text-[13px] font-semibold uppercase tracking-[0.06em] text-slate-500 mb-6">Pipeline Funnel</h2>
        <div className="space-y-3">
          {funnel.map((s, i) => (
            <div key={s.stage} className="flex items-center gap-4">
              <span className="text-[13px] text-slate-400 w-28 text-right shrink-0 font-medium">{s.stage}</span>
              <div className="flex-1 h-10 rounded-xl overflow-hidden bg-white/[0.02]">
                <div
                  className="h-full rounded-xl flex items-center justify-between px-4"
                  style={{ width: `${Math.max((s.count / funnelMax) * 100, 4)}%`, background: `linear-gradient(90deg, ${s.color}15, ${s.color}30)`, borderLeft: `3px solid ${s.color}` }}
                >
                  <span className="text-[13px] font-bold" style={{ color: s.color }}>{s.count.toLocaleString()}</span>
                  <span className="text-[11px] font-medium" style={{ color: `${s.color}99` }}>
                    {((s.count / funnelMax) * 100).toFixed(1)}%
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Activity Feed */}
      <div className="rounded-2xl p-6 bg-[#0c111d] border border-slate-400/[0.06]">
        <h2 className="text-[13px] font-semibold uppercase tracking-[0.06em] text-slate-500 mb-5">Recent Activity</h2>
        <div className="space-y-0">
          {activity.map((a, i) => (
            <div key={i} className="flex items-start gap-3.5 py-3" style={{ borderBottom: i < activity.length - 1 ? '1px solid rgba(148,163,184,0.04)' : 'none' }}>
              <div className="mt-1.5 w-2 h-2 rounded-full shrink-0" style={{ background: a.c, boxShadow: `0 0 6px ${a.c}50` }} />
              <div className="flex-1 min-w-0">
                <p className="text-sm text-slate-200 leading-relaxed">{a.e}</p>
                <p className="text-xs text-slate-600 mt-0.5">{a.t}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
