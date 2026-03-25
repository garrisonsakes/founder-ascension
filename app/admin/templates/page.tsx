'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'

interface Template {
  id: string
  name: string
  framework: string
  subject: string
}

const frameworkColors: Record<string, string> = {
  AIDA: '#14b8a6',
  PAS: '#22d3ee',
  BAB: '#a78bfa',
  'Star-Story-Solution': '#f59e0b',
  Custom: '#9ca3af',
}

export default function TemplatesPage() {
  const [templates, setTemplates] = useState<Template[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/admin/templates')
      .then((r) => r.json())
      .then((d) => setTemplates(d.templates || []))
      .catch(() => setTemplates([]))
      .finally(() => setLoading(false))
  }, [])

  // Group by framework
  const grouped = templates.reduce<Record<string, Template[]>>((acc, t) => {
    const fw = t.framework || 'Custom'
    if (!acc[fw]) acc[fw] = []
    acc[fw].push(t)
    return acc
  }, {})

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold" style={{ color: 'var(--admin-text)' }}>
            Templates
          </h1>
          <p className="text-sm mt-1" style={{ color: 'var(--admin-text-muted)' }}>
            {templates.length} email templates
          </p>
        </div>
        <Link
          href="/admin/templates/editor"
          className="px-4 py-2 rounded-lg text-sm font-medium transition-colors"
          style={{ backgroundColor: 'var(--admin-accent)', color: '#000' }}
        >
          + New Template
        </Link>
      </div>

      {loading ? (
        <div className="text-center py-8" style={{ color: 'var(--admin-text-muted)' }}>Loading templates...</div>
      ) : (
        <div className="space-y-8">
          {Object.entries(grouped).map(([framework, temps]) => (
            <div key={framework}>
              <h2 className="text-sm font-semibold uppercase tracking-wider mb-3" style={{ color: 'var(--admin-text-muted)' }}>
                {framework}
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                {temps.map((t) => (
                  <Link
                    key={t.id}
                    href={`/admin/templates/editor?id=${t.id}`}
                    className="rounded-xl p-5 transition-all duration-200 block"
                    style={{ backgroundColor: 'var(--admin-surface)', border: '1px solid var(--admin-border)' }}
                    onMouseEnter={(e) => (e.currentTarget.style.borderColor = 'var(--admin-accent)')}
                    onMouseLeave={(e) => (e.currentTarget.style.borderColor = 'var(--admin-border)')}
                  >
                    <div className="flex items-center gap-2 mb-3">
                      <h3 className="font-semibold text-sm" style={{ color: 'var(--admin-text)' }}>
                        {t.name}
                      </h3>
                      <span
                        className="px-2 py-0.5 rounded-full text-[10px] font-medium"
                        style={{
                          backgroundColor: `${frameworkColors[framework] || frameworkColors.Custom}20`,
                          color: frameworkColors[framework] || frameworkColors.Custom,
                        }}
                      >
                        {framework}
                      </span>
                    </div>
                    <p className="text-xs truncate" style={{ color: 'var(--admin-text-muted)' }}>
                      Subject: {t.subject}
                    </p>
                  </Link>
                ))}
              </div>
            </div>
          ))}
          {templates.length === 0 && (
            <div className="text-center py-12" style={{ color: 'var(--admin-text-muted)' }}>
              No templates yet. Create your first template to get started.
            </div>
          )}
        </div>
      )}
    </div>
  )
}
