'use client'

import { useEffect, useState, useMemo } from 'react'
import DataTable from '@/components/admin/DataTable'
import StatusBadge from '@/components/admin/StatusBadge'

interface Lead {
  id: string
  name: string
  company: string
  email: string
  score: number
  status: string
  source: string
  created: string
}

function ScoreCircle({ score }: { score: number }) {
  const radius = 10
  const circumference = 2 * Math.PI * radius
  const offset = circumference - (score / 100) * circumference
  return (
    <div className="relative flex items-center justify-center" style={{ width: 28, height: 28 }}>
      <svg width="28" height="28" viewBox="0 0 28 28" className="absolute inset-0">
        <circle cx="14" cy="14" r={radius} fill="none" stroke="rgba(20,184,166,0.15)" strokeWidth="2.5" />
        <circle
          cx="14" cy="14" r={radius} fill="none"
          stroke="var(--admin-accent)"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          transform="rotate(-90 14 14)"
          style={{ transition: 'stroke-dashoffset 0.6s ease' }}
        />
      </svg>
      <span className="text-[9px] font-bold" style={{ color: 'var(--admin-accent)' }}>{score}</span>
    </div>
  )
}

const columns = [
  { key: 'name', label: 'Name', sortable: true },
  { key: 'company', label: 'Company', sortable: true },
  { key: 'email', label: 'Email' },
  { key: 'score', label: 'Score', sortable: true },
  { key: 'status', label: 'Status' },
  { key: 'source', label: 'Source' },
  { key: 'created', label: 'Created', sortable: true },
]

const statusFilters = ['All', 'New', 'Active', 'Replied', 'Bounced', 'Completed']

export default function LeadsPage() {
  const [leads, setLeads] = useState<Lead[]>([])
  const [search, setSearch] = useState('')
  const [activeFilter, setActiveFilter] = useState('All')
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/admin/leads')
      .then((r) => r.json())
      .then((d) => setLeads(d.leads || []))
      .catch(() => setLeads([]))
      .finally(() => setLoading(false))
  }, [])

  const filtered = useMemo(() => leads.filter((l) => {
    const matchesSearch =
      !search ||
      l.name.toLowerCase().includes(search.toLowerCase()) ||
      l.company.toLowerCase().includes(search.toLowerCase()) ||
      l.email.toLowerCase().includes(search.toLowerCase())
    const matchesFilter = activeFilter === 'All' || l.status.toLowerCase() === activeFilter.toLowerCase()
    return matchesSearch && matchesFilter
  }), [leads, search, activeFilter])

  const pageSize = 20
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize))
  const paged = filtered.slice((page - 1) * pageSize, page * pageSize)

  const tableData = paged.map((l) => ({
    ...l,
    score: <ScoreCircle score={l.score} />,
    status: <StatusBadge status={l.status} />,
  }))

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-bold" style={{ color: 'var(--admin-text)' }}>
            Leads
          </h1>
          <span
            className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold"
            style={{ backgroundColor: 'rgba(20,184,166,0.15)', color: 'var(--admin-accent)' }}
          >
            {leads.length}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <button
            className="px-4 py-2 rounded-lg text-sm font-medium transition-all"
            style={{
              background: 'var(--admin-glass)',
              backdropFilter: 'blur(12px)',
              border: '1px solid var(--admin-glass-border)',
              color: 'var(--admin-text)',
            }}
          >
            <span className="flex items-center gap-2">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="17 8 12 3 7 8" />
                <line x1="12" y1="3" x2="12" y2="15" />
              </svg>
              Import CSV
            </span>
          </button>
          <button
            className="px-4 py-2 rounded-lg text-sm font-medium transition-all"
            style={{
              background: 'transparent',
              border: '1px solid var(--admin-accent)',
              color: 'var(--admin-accent)',
            }}
          >
            <span className="flex items-center gap-2">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 12a9 9 0 0 1-9 9m9-9a9 9 0 0 0-9-9m9 9H3m9 9a9 9 0 0 1-9-9m9 9c1.66 0 3-4.03 3-9s-1.34-9-3-9m0 18c-1.66 0-3-4.03-3-9s1.34-9 3-9" />
              </svg>
              Sync Apollo
            </span>
          </button>
        </div>
      </div>

      {/* Search bar */}
      <div className="relative w-full max-w-xl">
        <svg
          className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
          width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--admin-text-muted)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
        >
          <circle cx="11" cy="11" r="8" />
          <line x1="21" y1="21" x2="16.65" y2="16.65" />
        </svg>
        <input
          type="text"
          placeholder="Search by name, company, or email..."
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1) }}
          className="w-full pl-10 pr-4 py-2.5 rounded-lg text-sm outline-none transition-all"
          style={{
            backgroundColor: 'var(--admin-surface)',
            border: '1px solid var(--admin-border)',
            color: 'var(--admin-text)',
          }}
          onFocus={(e) => {
            e.currentTarget.style.borderColor = 'var(--admin-accent)'
            e.currentTarget.style.boxShadow = '0 0 0 3px rgba(20,184,166,0.1)'
          }}
          onBlur={(e) => {
            e.currentTarget.style.borderColor = 'var(--admin-border)'
            e.currentTarget.style.boxShadow = 'none'
          }}
        />
      </div>

      {/* Filter pills */}
      <div className="flex gap-2 flex-wrap">
        {statusFilters.map((f) => {
          const isActive = activeFilter === f
          return (
            <button
              key={f}
              onClick={() => { setActiveFilter(f); setPage(1) }}
              className="px-3.5 py-1.5 rounded-full text-xs font-medium transition-all"
              style={{
                background: isActive ? 'rgba(20,184,166,0.15)' : 'var(--admin-glass)',
                backdropFilter: 'blur(12px)',
                color: isActive ? 'var(--admin-accent)' : 'var(--admin-text-muted)',
                border: `1px solid ${isActive ? 'var(--admin-accent)' : 'var(--admin-glass-border)'}`,
                boxShadow: isActive ? '0 0 0 1px var(--admin-border-glow), 0 0 20px -4px rgba(20,184,166,0.15)' : 'none',
              }}
            >
              {f}
            </button>
          )
        })}
      </div>

      {loading ? (
        <div className="text-center py-12" style={{ color: 'var(--admin-text-muted)' }}>
          <div className="inline-block w-5 h-5 border-2 border-current border-t-transparent rounded-full animate-spin mb-2" />
          <p className="text-sm">Loading leads...</p>
        </div>
      ) : (
        <DataTable
          columns={columns}
          data={tableData}
          pagination={{ page, totalPages, total: tableData.length, pageSize: 25, onPageChange: setPage }}
        />
      )}
    </div>
  )
}
