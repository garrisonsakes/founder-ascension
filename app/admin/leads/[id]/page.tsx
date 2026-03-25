'use client'

import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import StatusBadge from '@/components/admin/StatusBadge'

interface LeadDetail {
  id: string
  name: string
  company: string
  title: string
  email: string
  phone: string
  score: number
  status: string
  source: string
  created: string
  enrichment: Record<string, string>
  scoreBreakdown: { factor: string; points: number }[]
  sequenceHistory: { date: string; action: string; detail: string }[]
}

export default function LeadDetailPage() {
  const params = useParams()
  const [lead, setLead] = useState<LeadDetail | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch(`/api/admin/leads/${params.id}`)
      .then((r) => r.json())
      .then(setLead)
      .catch(() => setLead(null))
      .finally(() => setLoading(false))
  }, [params.id])

  if (loading) {
    return (
      <div className="text-center py-12" style={{ color: 'var(--admin-text-muted)' }}>
        Loading lead...
      </div>
    )
  }

  if (!lead) {
    return (
      <div className="text-center py-12" style={{ color: 'var(--admin-text-muted)' }}>
        Lead not found
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold" style={{ color: 'var(--admin-text)' }}>
            {lead.name}
          </h1>
          <p className="text-sm mt-1" style={{ color: 'var(--admin-text-muted)' }}>
            {lead.title} at {lead.company}
          </p>
        </div>
        <StatusBadge status={lead.status} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Profile Card */}
        <div
          className="rounded-xl p-5 space-y-4"
          style={{ backgroundColor: 'var(--admin-surface)', border: '1px solid var(--admin-border)' }}
        >
          <h2 className="text-sm font-semibold uppercase tracking-wider" style={{ color: 'var(--admin-text-muted)' }}>
            Contact Info
          </h2>
          <div className="space-y-2 text-sm">
            <div>
              <span style={{ color: 'var(--admin-text-muted)' }}>Email: </span>
              <span style={{ color: 'var(--admin-text)' }}>{lead.email}</span>
            </div>
            <div>
              <span style={{ color: 'var(--admin-text-muted)' }}>Phone: </span>
              <span style={{ color: 'var(--admin-text)' }}>{lead.phone || '—'}</span>
            </div>
            <div>
              <span style={{ color: 'var(--admin-text-muted)' }}>Source: </span>
              <span style={{ color: 'var(--admin-text)' }}>{lead.source}</span>
            </div>
            <div>
              <span style={{ color: 'var(--admin-text-muted)' }}>Created: </span>
              <span style={{ color: 'var(--admin-text)' }}>{lead.created}</span>
            </div>
          </div>
        </div>

        {/* Score Breakdown */}
        <div
          className="rounded-xl p-5 space-y-4"
          style={{ backgroundColor: 'var(--admin-surface)', border: '1px solid var(--admin-border)' }}
        >
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold uppercase tracking-wider" style={{ color: 'var(--admin-text-muted)' }}>
              Score Breakdown
            </h2>
            <span className="text-2xl font-bold" style={{ color: 'var(--admin-metric)' }}>
              {lead.score}
            </span>
          </div>
          <div className="space-y-2">
            {(lead.scoreBreakdown || []).map((item, i) => (
              <div key={i} className="flex items-center justify-between text-sm">
                <span style={{ color: 'var(--admin-text)' }}>{item.factor}</span>
                <span className="font-medium" style={{ color: item.points > 0 ? 'var(--admin-success)' : 'var(--admin-error)' }}>
                  {item.points > 0 ? '+' : ''}{item.points}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Enrichment Data */}
        <div
          className="rounded-xl p-5 space-y-4"
          style={{ backgroundColor: 'var(--admin-surface)', border: '1px solid var(--admin-border)' }}
        >
          <h2 className="text-sm font-semibold uppercase tracking-wider" style={{ color: 'var(--admin-text-muted)' }}>
            Enrichment Data
          </h2>
          <div className="space-y-2 text-sm">
            {Object.entries(lead.enrichment || {}).map(([key, val]) => (
              <div key={key}>
                <span className="capitalize" style={{ color: 'var(--admin-text-muted)' }}>{key}: </span>
                <span style={{ color: 'var(--admin-text)' }}>{val}</span>
              </div>
            ))}
            {(!lead.enrichment || Object.keys(lead.enrichment).length === 0) && (
              <p style={{ color: 'var(--admin-text-muted)' }}>No enrichment data available</p>
            )}
          </div>
        </div>
      </div>

      {/* Sequence History */}
      <div
        className="rounded-xl p-5"
        style={{ backgroundColor: 'var(--admin-surface)', border: '1px solid var(--admin-border)' }}
      >
        <h2 className="text-sm font-semibold uppercase tracking-wider mb-4" style={{ color: 'var(--admin-text-muted)' }}>
          Sequence History
        </h2>
        <div className="space-y-3">
          {(lead.sequenceHistory || []).map((event, i) => (
            <div
              key={i}
              className="flex items-start gap-4 p-3 rounded-lg"
              style={{ backgroundColor: 'rgba(255,255,255,0.02)' }}
            >
              <span className="text-xs whitespace-nowrap pt-0.5" style={{ color: 'var(--admin-text-muted)' }}>
                {event.date}
              </span>
              <div>
                <span className="text-sm font-medium" style={{ color: 'var(--admin-accent)' }}>
                  {event.action}
                </span>
                <p className="text-xs mt-0.5" style={{ color: 'var(--admin-text-muted)' }}>
                  {event.detail}
                </p>
              </div>
            </div>
          ))}
          {(!lead.sequenceHistory || lead.sequenceHistory.length === 0) && (
            <p className="text-sm" style={{ color: 'var(--admin-text-muted)' }}>
              No sequence history yet
            </p>
          )}
        </div>
      </div>
    </div>
  )
}
