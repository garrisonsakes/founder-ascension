'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import StatusBadge from '@/components/admin/StatusBadge'

interface Campaign {
  id: string
  name: string
  status: string
  enrolled: number
  sent: number
  replied: number
  booked: number
}

function StatCell({ dot, label, value }: { dot: string; label: string; value: number }) {
  return (
    <div className="space-y-1">
      <div className="flex items-center gap-1.5">
        <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: dot }} />
        <span className="text-[10px] uppercase tracking-wider" style={{ color: 'var(--admin-text-muted)' }}>{label}</span>
      </div>
      <p className="text-lg font-bold" style={{ color: dot }}>{value}</p>
    </div>
  )
}

export default function CampaignsPage() {
  const [campaigns, setCampaigns] = useState<Campaign[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/admin/campaigns')
      .then((r) => r.json())
      .then((d) => setCampaigns(d.campaigns || []))
      .catch(() => setCampaigns([]))
      .finally(() => setLoading(false))
  }, [])

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold" style={{ color: 'var(--admin-text)' }}>
            Campaigns
          </h1>
          <p className="text-sm mt-1" style={{ color: 'var(--admin-text-muted)' }}>
            {campaigns.length} campaigns
          </p>
        </div>
        <Link
          href="/admin/campaigns/new"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold transition-all"
          style={{
            background: 'var(--admin-gradient-accent)',
            color: '#000',
            boxShadow: '0 0 20px -4px rgba(20,184,166,0.3)',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.boxShadow = '0 0 28px -2px rgba(20,184,166,0.5)'
            e.currentTarget.style.transform = 'translateY(-1px)'
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.boxShadow = '0 0 20px -4px rgba(20,184,166,0.3)'
            e.currentTarget.style.transform = 'translateY(0)'
          }}
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
            <line x1="12" y1="5" x2="12" y2="19" />
            <line x1="5" y1="12" x2="19" y2="12" />
          </svg>
          New Campaign
        </Link>
      </div>

      {loading ? (
        <div className="text-center py-12" style={{ color: 'var(--admin-text-muted)' }}>
          <div className="inline-block w-5 h-5 border-2 border-current border-t-transparent rounded-full animate-spin mb-2" />
          <p className="text-sm">Loading campaigns...</p>
        </div>
      ) : campaigns.length === 0 ? (
        /* Empty state */
        <div
          className="admin-glass flex flex-col items-center justify-center py-20 px-8 text-center"
        >
          <div
            className="w-20 h-20 rounded-2xl flex items-center justify-center mb-6"
            style={{ background: 'rgba(20,184,166,0.08)', border: '1px solid rgba(20,184,166,0.15)' }}
          >
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="var(--admin-accent)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <rect x="2" y="7" width="20" height="14" rx="2" />
              <polyline points="2 7 12 13 22 7" />
            </svg>
          </div>
          <h3 className="text-lg font-semibold mb-2" style={{ color: 'var(--admin-text)' }}>
            No campaigns yet
          </h3>
          <p className="text-sm mb-6 max-w-xs" style={{ color: 'var(--admin-text-muted)' }}>
            Create your first campaign to start booking calls
          </p>
          <Link
            href="/admin/campaigns/new"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold"
            style={{
              background: 'var(--admin-gradient-accent)',
              color: '#000',
              boxShadow: '0 0 20px -4px rgba(20,184,166,0.3)',
            }}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
              <line x1="12" y1="5" x2="12" y2="19" />
              <line x1="5" y1="12" x2="19" y2="12" />
            </svg>
            Create Campaign
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {campaigns.map((c) => {
            const replyRate = c.sent > 0 ? (c.replied / c.sent) * 100 : 0
            return (
              <Link
                key={c.id}
                href={`/admin/campaigns/${c.id}`}
                className="admin-glass admin-shimmer block p-5 transition-all duration-300"
                style={{ textDecoration: 'none' }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'translateY(-2px)'
                  e.currentTarget.style.boxShadow = '0 8px 32px -8px rgba(0,0,0,0.5), 0 0 0 1px var(--admin-border-hover)'
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'translateY(0)'
                  e.currentTarget.style.boxShadow = 'none'
                }}
              >
                {/* Header */}
                <div className="flex items-center justify-between mb-5">
                  <h3 className="font-semibold text-sm truncate mr-2" style={{ color: 'var(--admin-text)' }}>
                    {c.name}
                  </h3>
                  <StatusBadge status={c.status} />
                </div>

                {/* Stats 2x2 */}
                <div className="grid grid-cols-2 gap-4 mb-5">
                  <StatCell dot="#22d3ee" label="Enrolled" value={c.enrolled} />
                  <StatCell dot="var(--admin-accent)" label="Sent" value={c.sent} />
                  <StatCell dot="var(--admin-success)" label="Replied" value={c.replied} />
                  <StatCell dot="var(--admin-warning)" label="Booked" value={c.booked} />
                </div>

                {/* Reply rate progress bar */}
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-[10px] uppercase tracking-wider" style={{ color: 'var(--admin-text-muted)' }}>Reply rate</span>
                    <span className="text-[10px] font-semibold" style={{ color: 'var(--admin-accent)' }}>{replyRate.toFixed(1)}%</span>
                  </div>
                  <div className="w-full h-1 rounded-full overflow-hidden" style={{ backgroundColor: 'rgba(20,184,166,0.1)' }}>
                    <div
                      className="h-full rounded-full transition-all duration-700"
                      style={{
                        width: `${Math.min(replyRate, 100)}%`,
                        background: 'var(--admin-gradient-accent)',
                      }}
                    />
                  </div>
                </div>
              </Link>
            )
          })}
        </div>
      )}
    </div>
  )
}
