'use client'

import AutomationMap from '@/components/automation/AutomationMap'

export default function AutomationPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold" style={{ color: 'var(--admin-text)' }}>
          Automation
        </h1>
        <p className="text-sm mt-1" style={{ color: 'var(--admin-text-muted)' }}>
          System automation map and flow visualization
        </p>
      </div>

      <div
        className="rounded-xl overflow-hidden"
        style={{ border: '1px solid var(--admin-border)', minHeight: '600px' }}
      >
        <AutomationMap />
      </div>
    </div>
  )
}
