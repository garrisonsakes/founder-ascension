'use client'

import { useState, useRef, useCallback } from 'react'

const frameworks = ['AIDA', 'PAS', 'BAB', 'Star-Story-Solution', 'Custom']

const variables = ['{{firstName}}', '{{lastName}}', '{{company}}', '{{title}}', '{{painPoint}}', '{{metric}}']

const sampleData: Record<string, string> = {
  '{{firstName}}': 'Sarah',
  '{{lastName}}': 'Chen',
  '{{company}}': 'Acme Corp',
  '{{title}}': 'VP of Engineering',
  '{{painPoint}}': 'scaling engineering team',
  '{{metric}}': '3x faster hiring',
}

export default function TemplateEditorPage() {
  const [name, setName] = useState('')
  const [framework, setFramework] = useState('AIDA')
  const [subject, setSubject] = useState('')
  const [body, setBody] = useState('')
  const [saving, setSaving] = useState(false)
  const bodyRef = useRef<HTMLTextAreaElement>(null)

  const renderPreview = (text: string) => {
    let rendered = text
    for (const [key, value] of Object.entries(sampleData)) {
      rendered = rendered.replaceAll(key, value)
    }
    return rendered
  }

  const insertVariable = useCallback((variable: string) => {
    const ta = bodyRef.current
    if (!ta) return
    const start = ta.selectionStart
    const end = ta.selectionEnd
    const newBody = body.slice(0, start) + variable + body.slice(end)
    setBody(newBody)
    requestAnimationFrame(() => {
      ta.focus()
      ta.selectionStart = ta.selectionEnd = start + variable.length
    })
  }, [body])

  const handleSave = async () => {
    setSaving(true)
    try {
      await fetch('/api/admin/templates', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, framework, subject, body }),
      })
    } catch {
      // handle error
    } finally {
      setSaving(false)
    }
  }

  const inputStyle = {
    backgroundColor: 'var(--admin-surface)',
    border: '1px solid var(--admin-border)',
    color: 'var(--admin-text)',
  }

  const focusHandler = (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    e.currentTarget.style.borderColor = 'var(--admin-accent)'
    e.currentTarget.style.boxShadow = '0 0 0 3px rgba(20,184,166,0.1)'
  }
  const blurHandler = (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    e.currentTarget.style.borderColor = 'var(--admin-border)'
    e.currentTarget.style.boxShadow = 'none'
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold" style={{ color: 'var(--admin-text)' }}>
          Template Editor
        </h1>
        <p className="text-sm mt-1" style={{ color: 'var(--admin-text-muted)' }}>
          Create or edit an email template
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Editor Side */}
        <div className="admin-glass p-6 space-y-5">
          {/* Template Name */}
          <div>
            <label className="block text-xs font-medium uppercase tracking-wider mb-2" style={{ color: 'var(--admin-text-muted)' }}>
              Template Name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Cold Intro - Engineering Leaders"
              className="w-full px-4 py-2.5 rounded-lg text-sm outline-none transition-all"
              style={inputStyle}
              onFocus={focusHandler}
              onBlur={blurHandler}
            />
          </div>

          {/* Framework as pill toggle group */}
          <div>
            <label className="block text-xs font-medium uppercase tracking-wider mb-2" style={{ color: 'var(--admin-text-muted)' }}>
              Framework
            </label>
            <div className="flex flex-wrap gap-1.5">
              {frameworks.map((fw) => {
                const isActive = framework === fw
                return (
                  <button
                    key={fw}
                    onClick={() => setFramework(fw)}
                    className="px-3.5 py-1.5 rounded-full text-xs font-medium transition-all"
                    style={{
                      background: isActive ? 'rgba(20,184,166,0.15)' : 'rgba(255,255,255,0.03)',
                      color: isActive ? 'var(--admin-accent)' : 'var(--admin-text-muted)',
                      border: `1px solid ${isActive ? 'var(--admin-accent)' : 'var(--admin-border)'}`,
                      boxShadow: isActive ? '0 0 12px -2px rgba(20,184,166,0.2)' : 'none',
                    }}
                  >
                    {fw}
                  </button>
                )
              })}
            </div>
          </div>

          {/* Subject Line + AI Assist */}
          <div>
            <label className="block text-xs font-medium uppercase tracking-wider mb-2" style={{ color: 'var(--admin-text-muted)' }}>
              Subject Line
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="e.g. Quick question about {{company}}"
                className="flex-1 px-4 py-2.5 rounded-lg text-sm outline-none transition-all"
                style={inputStyle}
                onFocus={focusHandler}
                onBlur={blurHandler}
              />
              <button
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold shrink-0 transition-all"
                style={{
                  background: 'var(--admin-gradient-accent)',
                  color: '#000',
                  boxShadow: '0 0 16px -4px rgba(20,184,166,0.3)',
                }}
                onMouseEnter={(e) => { e.currentTarget.style.boxShadow = '0 0 24px -2px rgba(20,184,166,0.5)' }}
                onMouseLeave={(e) => { e.currentTarget.style.boxShadow = '0 0 16px -4px rgba(20,184,166,0.3)' }}
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 2l2.4 7.2L22 12l-7.6 2.8L12 22l-2.4-7.2L2 12l7.6-2.8z" />
                </svg>
                AI Assist
              </button>
            </div>
          </div>

          {/* Body */}
          <div>
            <label className="block text-xs font-medium uppercase tracking-wider mb-2" style={{ color: 'var(--admin-text-muted)' }}>
              Body
            </label>
            <textarea
              ref={bodyRef}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              rows={14}
              placeholder="Hi {{firstName}},&#10;&#10;I noticed {{company}} is..."
              className="w-full px-4 py-3 rounded-lg text-sm outline-none resize-none transition-all"
              style={{
                ...inputStyle,
                fontFamily: 'var(--font-dm-mono), monospace',
                lineHeight: 1.6,
              }}
              onFocus={focusHandler}
              onBlur={blurHandler}
            />
          </div>

          {/* Variable pills */}
          <div>
            <span className="text-[10px] uppercase tracking-wider font-medium" style={{ color: 'var(--admin-text-muted)' }}>
              Variables — click to insert
            </span>
            <div className="flex flex-wrap gap-1.5 mt-2">
              {variables.map((v) => (
                <button
                  key={v}
                  onClick={() => insertVariable(v)}
                  className="px-2.5 py-1 rounded-md text-[11px] font-mono transition-all"
                  style={{
                    background: 'rgba(20,184,166,0.08)',
                    color: 'var(--admin-accent)',
                    border: '1px solid rgba(20,184,166,0.15)',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = 'rgba(20,184,166,0.15)'
                    e.currentTarget.style.borderColor = 'var(--admin-accent)'
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = 'rgba(20,184,166,0.08)'
                    e.currentTarget.style.borderColor = 'rgba(20,184,166,0.15)'
                  }}
                >
                  {v}
                </button>
              ))}
            </div>
          </div>

          {/* Save button */}
          <button
            onClick={handleSave}
            disabled={!name || !subject || !body || saving}
            className="w-full py-3 rounded-lg text-sm font-semibold transition-all disabled:opacity-40"
            style={{
              background: 'var(--admin-gradient-accent)',
              color: '#000',
              boxShadow: '0 0 20px -4px rgba(20,184,166,0.3)',
            }}
            onMouseEnter={(e) => {
              if (!e.currentTarget.disabled) e.currentTarget.style.boxShadow = '0 0 28px -2px rgba(20,184,166,0.5)'
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.boxShadow = '0 0 20px -4px rgba(20,184,166,0.3)'
            }}
          >
            {saving ? 'Saving...' : 'Save Template'}
          </button>
        </div>

        {/* Preview Side — mock email client */}
        <div className="admin-glass p-0 h-fit overflow-hidden">
          {/* Email chrome header */}
          <div className="px-6 py-4" style={{ borderBottom: '1px solid var(--admin-border)' }}>
            <div className="flex items-center gap-1.5 mb-4">
              <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: '#ef4444' }} />
              <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: '#f59e0b' }} />
              <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: '#22c55e' }} />
              <span className="ml-3 text-[10px] uppercase tracking-wider font-medium" style={{ color: 'var(--admin-text-muted)' }}>
                Preview
              </span>
            </div>

            <div className="space-y-2 text-sm">
              <div className="flex gap-3">
                <span className="shrink-0 text-xs font-medium w-14 text-right" style={{ color: 'var(--admin-text-muted)' }}>From:</span>
                <span style={{ color: 'var(--admin-text-secondary)' }}>you@founderascension.com</span>
              </div>
              <div className="flex gap-3">
                <span className="shrink-0 text-xs font-medium w-14 text-right" style={{ color: 'var(--admin-text-muted)' }}>To:</span>
                <span style={{ color: 'var(--admin-text-secondary)' }}>sarah.chen@acmecorp.com</span>
              </div>
              <div className="flex gap-3">
                <span className="shrink-0 text-xs font-medium w-14 text-right" style={{ color: 'var(--admin-text-muted)' }}>Subject:</span>
                <span className="font-medium" style={{ color: 'var(--admin-text)' }}>
                  {subject ? renderPreview(subject) : <span style={{ color: 'var(--admin-text-muted)' }}>Enter a subject line...</span>}
                </span>
              </div>
            </div>
          </div>

          {/* Email body */}
          <div className="px-6 py-5">
            <div
              className="text-sm whitespace-pre-wrap leading-relaxed min-h-[200px]"
              style={{ color: 'var(--admin-text)' }}
            >
              {body ? renderPreview(body) : (
                <span style={{ color: 'var(--admin-text-muted)' }}>Start writing to see preview...</span>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
