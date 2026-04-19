'use client'

import { useEffect, useState, useMemo, useCallback } from 'react'

interface Prospect {
  id: string
  name: string
  category: string | null
  city: string | null
  state: string | null
  phone: string | null
  email: string | null
  rating: number | null
  review_count: number
  affordability_score: number
  affordability_tier: string | null
  estimated_deal_value_low: number | null
  estimated_deal_value_high: number | null
  status: string
  call_outcome: string | null
  voice_agent_upsell: boolean
  preview_url: string | null
  last_called_at: string | null
  last_emailed_at: string | null
  scraped_at: string
}

interface PipelineStats {
  total: number
  scraped: number
  siteReady: number
  emailed: number
  called: number
  pitched: number
  won: number
  pipelineValue: number
}

const STATUS_COLORS: Record<string, string> = {
  scraped:      '#64748b',
  site_building:'#f59e0b',
  site_ready:   '#3b82f6',
  emailed:      '#8b5cf6',
  called:       '#06b6d4',
  pitched:      '#14b8a6',
  won:          '#22c55e',
  lost:         '#ef4444',
  no_contact:   '#6b7280',
}

const TIER_LABELS: Record<string, { label: string; color: string }> = {
  tier1: { label: '$10k–$20k', color: '#f59e0b' },
  tier2: { label: '$5k–$10k', color: '#14b8a6' },
  tier3: { label: '$3k–$5k',  color: '#8b5cf6' },
}

function fmt(n: number | null) {
  if (!n) return '—'
  return `$${n.toLocaleString()}`
}

function StatusBadge({ status }: { status: string }) {
  const color = STATUS_COLORS[status] ?? '#64748b'
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 5,
      padding: '3px 9px', borderRadius: 20,
      background: `${color}18`,
      border: `1px solid ${color}40`,
      color, fontSize: 11, fontWeight: 600, whiteSpace: 'nowrap',
    }}>
      <span style={{ width: 5, height: 5, borderRadius: '50%', background: color, flexShrink: 0 }} />
      {status.replace('_', ' ')}
    </span>
  )
}

function ScoreBar({ score }: { score: number }) {
  const color = score >= 70 ? '#22c55e' : score >= 50 ? '#14b8a6' : '#f59e0b'
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
      <div style={{ flex: 1, height: 4, background: 'rgba(255,255,255,0.06)', borderRadius: 4, overflow: 'hidden' }}>
        <div style={{ width: `${score}%`, height: '100%', background: color, borderRadius: 4, transition: 'width 0.6s ease' }} />
      </div>
      <span style={{ fontSize: 11, fontWeight: 700, color, minWidth: 24 }}>{score}</span>
    </div>
  )
}

function ScrapeModal({ onClose, onDone }: { onClose: () => void; onDone: () => void }) {
  const [city, setCity] = useState('')
  const [state, setState] = useState('')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<{ totalQualified?: number } | null>(null)

  async function handleScrape() {
    if (!city || !state) return
    setLoading(true)
    try {
      const res = await fetch('/api/gmaps/scrape', {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'x-admin-key': '' },
        body: JSON.stringify({ city, state }),
      })
      const data = await res.json()
      setResult(data)
      onDone()
    } catch {
      setResult({ totalQualified: 0 })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 50,
      background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(4px)',
      display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20,
    }} onClick={onClose}>
      <div style={{
        background: '#0d1117', border: '1px solid rgba(255,255,255,0.08)',
        borderRadius: 16, padding: 32, width: '100%', maxWidth: 440,
      }} onClick={e => e.stopPropagation()}>
        <h2 style={{ color: '#e2e8f0', fontSize: 18, fontWeight: 700, margin: '0 0 20px' }}>
          Scrape Google Maps
        </h2>

        {result ? (
          <div style={{ textAlign: 'center', padding: '20px 0' }}>
            <div style={{ fontSize: 40, marginBottom: 12 }}>✅</div>
            <p style={{ color: '#14b8a6', fontWeight: 700, fontSize: 18 }}>
              {result.totalQualified} qualified prospects found
            </p>
            <button onClick={onClose} style={{
              marginTop: 16, padding: '10px 24px',
              background: 'linear-gradient(135deg, #14b8a6, #06b6d4)',
              color: '#000', fontWeight: 700, borderRadius: 8, border: 'none', cursor: 'pointer',
            }}>Done</button>
          </div>
        ) : (
          <>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {[
                { label: 'City', val: city, set: setCity, placeholder: 'Phoenix' },
                { label: 'State (abbrev)', val: state, set: setState, placeholder: 'AZ' },
              ].map(f => (
                <div key={f.label}>
                  <label style={{ color: '#94a3b8', fontSize: 11, fontWeight: 600, letterSpacing: '0.05em', textTransform: 'uppercase', display: 'block', marginBottom: 6 }}>{f.label}</label>
                  <input value={f.val} onChange={e => f.set(e.target.value)} placeholder={f.placeholder}
                    style={{ width: '100%', padding: '10px 12px', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, color: '#e2e8f0', fontSize: 14, outline: 'none', boxSizing: 'border-box' }} />
                </div>
              ))}
            </div>
            <div style={{ display: 'flex', gap: 10, marginTop: 20 }}>
              <button onClick={onClose} style={{ flex: 1, padding: '10px 16px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, color: '#94a3b8', cursor: 'pointer', fontSize: 14 }}>
                Cancel
              </button>
              <button onClick={handleScrape} disabled={loading || !city || !state} style={{
                flex: 2, padding: '10px 16px',
                background: 'linear-gradient(135deg, #14b8a6, #06b6d4)',
                border: 'none', borderRadius: 8, color: '#000', fontWeight: 700, cursor: 'pointer', fontSize: 14,
                opacity: loading || !city || !state ? 0.6 : 1,
              }}>
                {loading ? 'Scraping...' : 'Start Scrape'}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

const STATUSES = ['all', 'scraped', 'site_ready', 'emailed', 'called', 'pitched', 'won', 'lost']
const TIERS = ['all', 'tier1', 'tier2', 'tier3']

export default function ProspectsPage() {
  const [prospects, setProspects] = useState<Prospect[]>([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(1)
  const [statusFilter, setStatusFilter] = useState('all')
  const [tierFilter, setTierFilter] = useState('all')
  const [search, setSearch] = useState('')
  const [scrapeModal, setScrapeModal] = useState(false)
  const [actionLoading, setActionLoading] = useState<string | null>(null)

  const pageSize = 25

  const fetchProspects = useCallback(async () => {
    setLoading(true)
    const params = new URLSearchParams({
      page: String(page),
      limit: String(pageSize),
      ...(statusFilter !== 'all' && { status: statusFilter }),
      ...(tierFilter !== 'all' && { tier: tierFilter }),
      ...(search && { search }),
    })
    try {
      const res = await fetch(`/api/gmaps/prospects?${params}`)
      const data = await res.json()
      setProspects(data.prospects ?? [])
      setTotal(data.total ?? 0)
    } catch {
      setProspects([])
    } finally {
      setLoading(false)
    }
  }, [page, statusFilter, tierFilter, search])

  useEffect(() => { fetchProspects() }, [fetchProspects])

  const stats = useMemo((): PipelineStats => {
    const p = prospects
    return {
      total,
      scraped: p.filter(x => x.status === 'scraped').length,
      siteReady: p.filter(x => x.status === 'site_ready').length,
      emailed: p.filter(x => x.status === 'emailed').length,
      called: p.filter(x => x.status === 'called').length,
      pitched: p.filter(x => x.status === 'pitched').length,
      won: p.filter(x => x.status === 'won').length,
      pipelineValue: p.reduce((s, x) => s + (x.estimated_deal_value_high ?? 0), 0),
    }
  }, [prospects, total])

  async function buildSite(prospectId: string) {
    setActionLoading(prospectId + '-build')
    try {
      await fetch('/api/website-builder/generate', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ prospect_id: prospectId }),
      })
      await fetchProspects()
    } finally {
      setActionLoading(null)
    }
  }

  async function makeCall(prospectId: string) {
    setActionLoading(prospectId + '-call')
    try {
      await fetch('/api/voice/call', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ prospect_id: prospectId, type: 'pitch' }),
      })
      await fetchProspects()
    } finally {
      setActionLoading(null)
    }
  }

  const totalPages = Math.max(1, Math.ceil(total / pageSize))

  return (
    <div className="space-y-6">
      {scrapeModal && (
        <ScrapeModal onClose={() => setScrapeModal(false)} onDone={fetchProspects} />
      )}

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold" style={{ color: 'var(--admin-text)' }}>
            Website Sales Pipeline
          </h1>
          <p className="text-sm mt-1" style={{ color: 'var(--admin-text-muted)' }}>
            {total.toLocaleString()} prospects · ${(stats.pipelineValue / 1000).toFixed(0)}k pipeline value
          </p>
        </div>
        <button
          onClick={() => setScrapeModal(true)}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold transition-all"
          style={{
            background: 'var(--admin-gradient-accent)',
            color: '#000',
            boxShadow: '0 0 20px -4px rgba(20,184,166,0.3)',
          }}
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
            <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          Scrape Google Maps
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 xl:grid-cols-7 gap-3">
        {[
          { label: 'Scraped',   value: stats.scraped,   color: '#64748b' },
          { label: 'Site Ready',value: stats.siteReady, color: '#3b82f6' },
          { label: 'Emailed',   value: stats.emailed,   color: '#8b5cf6' },
          { label: 'Called',    value: stats.called,    color: '#06b6d4' },
          { label: 'Pitched',   value: stats.pitched,   color: '#14b8a6' },
          { label: 'Won',       value: stats.won,       color: '#22c55e' },
          { label: 'Pipeline',  value: `$${(stats.pipelineValue / 1000).toFixed(0)}k`, color: '#f59e0b' },
        ].map(kpi => (
          <div key={kpi.label} className="admin-glass p-4 rounded-xl">
            <div style={{ color: 'var(--admin-text-muted)', fontSize: 10, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 4 }}>
              {kpi.label}
            </div>
            <div style={{ color: kpi.color, fontSize: 20, fontWeight: 700 }}>{kpi.value}</div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <svg className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--admin-text-muted)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <input
            type="text" placeholder="Search businesses..." value={search}
            onChange={e => { setSearch(e.target.value); setPage(1) }}
            className="w-full pl-9 pr-4 py-2 rounded-lg text-sm outline-none"
            style={{ background: 'var(--admin-surface)', border: '1px solid var(--admin-border)', color: 'var(--admin-text)' }}
          />
        </div>
        <div className="flex gap-2 flex-wrap">
          {STATUSES.map(s => (
            <button key={s} onClick={() => { setStatusFilter(s); setPage(1) }}
              className="px-3 py-1.5 rounded-full text-xs font-medium transition-all"
              style={{
                background: statusFilter === s ? `${STATUS_COLORS[s] ?? 'rgba(20,184,166,0.15)'}18` : 'var(--admin-glass)',
                color: statusFilter === s ? (STATUS_COLORS[s] ?? 'var(--admin-accent)') : 'var(--admin-text-muted)',
                border: `1px solid ${statusFilter === s ? (STATUS_COLORS[s] ?? 'var(--admin-accent)') + '40' : 'var(--admin-glass-border)'}`,
              }}>
              {s === 'all' ? 'All' : s.replace('_', ' ')}
            </button>
          ))}
        </div>
        <div className="flex gap-2">
          {TIERS.map(t => (
            <button key={t} onClick={() => { setTierFilter(t); setPage(1) }}
              className="px-3 py-1.5 rounded-full text-xs font-medium transition-all"
              style={{
                background: tierFilter === t ? 'rgba(20,184,166,0.12)' : 'var(--admin-glass)',
                color: tierFilter === t ? 'var(--admin-accent)' : 'var(--admin-text-muted)',
                border: `1px solid ${tierFilter === t ? 'var(--admin-accent)' : 'var(--admin-glass-border)'}`,
              }}>
              {t === 'all' ? 'All Tiers' : TIER_LABELS[t]?.label ?? t}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      {loading ? (
        <div className="text-center py-16" style={{ color: 'var(--admin-text-muted)' }}>
          <div className="inline-block w-5 h-5 border-2 border-current border-t-transparent rounded-full animate-spin mb-2" />
          <p className="text-sm">Loading prospects...</p>
        </div>
      ) : prospects.length === 0 ? (
        <div className="admin-glass rounded-2xl flex flex-col items-center justify-center py-20 text-center">
          <div style={{ fontSize: 48, marginBottom: 16 }}>🗺️</div>
          <h3 className="text-lg font-semibold mb-2" style={{ color: 'var(--admin-text)' }}>No prospects yet</h3>
          <p className="text-sm mb-6" style={{ color: 'var(--admin-text-muted)' }}>
            Scrape Google Maps to find businesses without websites
          </p>
          <button onClick={() => setScrapeModal(true)}
            className="px-5 py-2.5 rounded-lg text-sm font-semibold"
            style={{ background: 'var(--admin-gradient-accent)', color: '#000' }}>
            Start Scraping
          </button>
        </div>
      ) : (
        <div className="admin-glass rounded-xl overflow-hidden">
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--admin-border)' }}>
                  {['Business', 'Category', 'Location', 'Score / Deal', 'Status', 'Upsell', 'Actions'].map(h => (
                    <th key={h} style={{
                      padding: '12px 16px', textAlign: 'left',
                      fontSize: 10, fontWeight: 600, letterSpacing: '0.08em',
                      textTransform: 'uppercase', color: 'var(--admin-text-muted)',
                      whiteSpace: 'nowrap',
                    }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {prospects.map((p, i) => (
                  <tr key={p.id} style={{
                    borderBottom: '1px solid var(--admin-border)',
                    background: i % 2 === 0 ? 'transparent' : 'rgba(255,255,255,0.01)',
                    transition: 'background 0.15s',
                  }}
                    onMouseEnter={e => (e.currentTarget.style.background = 'rgba(20,184,166,0.04)')}
                    onMouseLeave={e => (e.currentTarget.style.background = i % 2 === 0 ? 'transparent' : 'rgba(255,255,255,0.01)')}
                  >
                    {/* Business */}
                    <td style={{ padding: '12px 16px' }}>
                      <div style={{ fontWeight: 600, fontSize: 13, color: 'var(--admin-text)', maxWidth: 180, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {p.name}
                      </div>
                      {p.phone && <div style={{ fontSize: 11, color: 'var(--admin-text-muted)', marginTop: 2 }}>{p.phone}</div>}
                      {p.rating && (
                        <div style={{ fontSize: 10, color: '#f59e0b', marginTop: 1 }}>
                          {'★'.repeat(Math.round(p.rating))} ({p.review_count})
                        </div>
                      )}
                    </td>

                    {/* Category */}
                    <td style={{ padding: '12px 16px' }}>
                      <span style={{ fontSize: 12, color: 'var(--admin-text-muted)' }}>
                        {p.category ?? '—'}
                      </span>
                    </td>

                    {/* Location */}
                    <td style={{ padding: '12px 16px' }}>
                      <span style={{ fontSize: 12, color: 'var(--admin-text-muted)' }}>
                        {[p.city, p.state].filter(Boolean).join(', ') || '—'}
                      </span>
                    </td>

                    {/* Score / Deal */}
                    <td style={{ padding: '12px 16px', minWidth: 140 }}>
                      <ScoreBar score={p.affordability_score} />
                      {p.affordability_tier && (
                        <div style={{ marginTop: 4, fontSize: 10, color: TIER_LABELS[p.affordability_tier]?.color ?? '#64748b', fontWeight: 600 }}>
                          {TIER_LABELS[p.affordability_tier]?.label} · {fmt(p.estimated_deal_value_low)}–{fmt(p.estimated_deal_value_high)}
                        </div>
                      )}
                    </td>

                    {/* Status */}
                    <td style={{ padding: '12px 16px' }}>
                      <StatusBadge status={p.status} />
                      {p.call_outcome && (
                        <div style={{ fontSize: 10, color: 'var(--admin-text-muted)', marginTop: 3 }}>
                          Call: {p.call_outcome}
                        </div>
                      )}
                    </td>

                    {/* Voice Agent Upsell */}
                    <td style={{ padding: '12px 16px' }}>
                      {p.voice_agent_upsell ? (
                        <span style={{ fontSize: 10, color: '#06b6d4', fontWeight: 700, background: 'rgba(6,182,212,0.1)', padding: '2px 8px', borderRadius: 20, border: '1px solid rgba(6,182,212,0.2)' }}>
                          AI AGENT
                        </span>
                      ) : (
                        <span style={{ color: '#334155', fontSize: 12 }}>—</span>
                      )}
                    </td>

                    {/* Actions */}
                    <td style={{ padding: '12px 16px' }}>
                      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                        {/* Build site */}
                        {p.status === 'scraped' && (
                          <button
                            onClick={() => buildSite(p.id)}
                            disabled={actionLoading === p.id + '-build'}
                            title="Generate website with Claude AI"
                            style={{
                              padding: '5px 10px', borderRadius: 6, fontSize: 11, fontWeight: 600,
                              background: 'rgba(59,130,246,0.15)', color: '#3b82f6',
                              border: '1px solid rgba(59,130,246,0.3)', cursor: 'pointer',
                              opacity: actionLoading === p.id + '-build' ? 0.6 : 1,
                            }}>
                            {actionLoading === p.id + '-build' ? 'Building...' : '🌐 Build Site'}
                          </button>
                        )}

                        {/* Preview */}
                        {p.preview_url && (
                          <a href={p.preview_url} target="_blank" rel="noopener noreferrer"
                            style={{
                              padding: '5px 10px', borderRadius: 6, fontSize: 11, fontWeight: 600,
                              background: 'rgba(20,184,166,0.12)', color: '#14b8a6',
                              border: '1px solid rgba(20,184,166,0.25)', textDecoration: 'none',
                              display: 'inline-block',
                            }}>
                            👁 Preview
                          </a>
                        )}

                        {/* Call */}
                        {p.status === 'site_ready' && p.phone && (
                          <button
                            onClick={() => makeCall(p.id)}
                            disabled={actionLoading === p.id + '-call'}
                            title="Initiate AI voice call via Bland.ai"
                            style={{
                              padding: '5px 10px', borderRadius: 6, fontSize: 11, fontWeight: 600,
                              background: 'rgba(6,182,212,0.12)', color: '#06b6d4',
                              border: '1px solid rgba(6,182,212,0.25)', cursor: 'pointer',
                              opacity: actionLoading === p.id + '-call' ? 0.6 : 1,
                            }}>
                            {actionLoading === p.id + '-call' ? 'Calling...' : '📞 Call'}
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div style={{ padding: '14px 20px', borderTop: '1px solid var(--admin-border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ fontSize: 12, color: 'var(--admin-text-muted)' }}>
                Page {page} of {totalPages} · {total.toLocaleString()} total
              </span>
              <div style={{ display: 'flex', gap: 6 }}>
                {[
                  { label: '←', fn: () => setPage(p => Math.max(1, p - 1)), disabled: page === 1 },
                  { label: '→', fn: () => setPage(p => Math.min(totalPages, p + 1)), disabled: page === totalPages },
                ].map(btn => (
                  <button key={btn.label} onClick={btn.fn} disabled={btn.disabled}
                    style={{
                      padding: '6px 14px', borderRadius: 6, fontSize: 13, fontWeight: 600,
                      background: 'var(--admin-glass)', border: '1px solid var(--admin-glass-border)',
                      color: btn.disabled ? '#334155' : 'var(--admin-text)',
                      cursor: btn.disabled ? 'not-allowed' : 'pointer',
                    }}>
                    {btn.label}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
