'use client'

import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import StatusBadge from '@/components/admin/StatusBadge'
import DataTable from '@/components/admin/DataTable'
import KPICard from '@/components/admin/KPICard'

interface CampaignDetail {
  id: string
  name: string
  description: string
  status: string
  enrolled: number
  sent: number
  replied: number
  booked: number
  steps: { step: number; template: string; sent: number; opened: number; replied: number }[]
  leads: { name: string; email: string; status: string; lastActivity: string }[]
}

const leadColumns = [
  { key: 'name', label: 'Name', sortable: true },
  { key: 'email', label: 'Email' },
  { key: 'status', label: 'Status' },
  { key: 'lastActivity', label: 'Last Activity', sortable: true },
]

export default function CampaignDetailPage() {
  const params = useParams()
  const [campaign, setCampaign] = useState<CampaignDetail | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch(`/api/admin/campaigns/${params.id}`)
      .then((r) => r.json())
      .then(setCampaign)
      .catch(() => setCampaign(null))
      .finally(() => setLoading(false))
  }, [params.id])

  if (loading) {
    return <div className="text-center py-12" style={{ color: 'var(--admin-text-muted)' }}>Loading campaign...</div>
  }

  if (!campaign) {
    return <div className="text-center py-12" style={{ color: 'var(--admin-text-muted)' }}>Campaign not found</div>
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold" style={{ color: 'var(--admin-text)' }}>{campaign.name}</h1>
          <p className="text-sm mt-1" style={{ color: 'var(--admin-text-muted)' }}>{campaign.description}</p>
        </div>
        <StatusBadge status={campaign.status} />
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KPICard label="Enrolled" value={campaign.enrolled} icon="◎" />
        <KPICard label="Emails Sent" value={campaign.sent} icon="✉" />
        <KPICard label="Replied" value={campaign.replied} icon="↩" />
        <KPICard label="Booked" value={campaign.booked} icon="☎" />
      </div>

      {/* Per-Step Performance */}
      <div
        className="rounded-xl p-5"
        style={{ backgroundColor: 'var(--admin-surface)', border: '1px solid var(--admin-border)' }}
      >
        <h2 className="text-sm font-semibold uppercase tracking-wider mb-4" style={{ color: 'var(--admin-text-muted)' }}>
          Step Performance
        </h2>
        <div className="space-y-3">
          {(campaign.steps || []).map((step) => (
            <div
              key={step.step}
              className="flex items-center gap-4 p-3 rounded-lg"
              style={{ backgroundColor: 'rgba(255,255,255,0.02)' }}
            >
              <span className="text-xs font-bold w-8 text-center" style={{ color: 'var(--admin-accent)' }}>
                Step {step.step}
              </span>
              <span className="flex-1 text-sm" style={{ color: 'var(--admin-text)' }}>{step.template}</span>
              <div className="flex gap-6 text-xs">
                <span style={{ color: 'var(--admin-text-muted)' }}>Sent: <strong style={{ color: 'var(--admin-metric)' }}>{step.sent}</strong></span>
                <span style={{ color: 'var(--admin-text-muted)' }}>Opened: <strong style={{ color: 'var(--admin-metric)' }}>{step.opened}</strong></span>
                <span style={{ color: 'var(--admin-text-muted)' }}>Replied: <strong style={{ color: 'var(--admin-success)' }}>{step.replied}</strong></span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Enrolled Leads */}
      <div>
        <h2 className="text-sm font-semibold uppercase tracking-wider mb-4" style={{ color: 'var(--admin-text-muted)' }}>
          Enrolled Leads
        </h2>
        <DataTable columns={leadColumns} data={campaign.leads || []} />
      </div>
    </div>
  )
}
