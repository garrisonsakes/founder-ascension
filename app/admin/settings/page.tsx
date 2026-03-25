'use client'

import { useState, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

interface SendingAccount {
  email: string
  domain: string
  warmupStatus: 'active' | 'warming' | 'paused'
  dailyLimit: number
  enabled: boolean
}

interface SuppressionEntry {
  email: string
  reason: string
}

const defaultAccounts: SendingAccount[] = [
  { email: 'outreach@founderascension.com', domain: 'founderascension.com', warmupStatus: 'active', dailyLimit: 50, enabled: true },
  { email: 'hello@founderascension.com', domain: 'founderascension.com', warmupStatus: 'warming', dailyLimit: 25, enabled: true },
]

const warmupColors: Record<string, { bg: string; text: string }> = {
  active: { bg: 'rgba(34,197,94,0.15)', text: 'var(--admin-success)' },
  warming: { bg: 'rgba(245,158,11,0.15)', text: 'var(--admin-warning)' },
  paused: { bg: 'rgba(156,163,175,0.15)', text: 'var(--admin-text-muted)' },
}

const reasonColors: Record<string, string> = {
  'manual': 'var(--admin-text-muted)',
  'bounced': 'var(--admin-error)',
  'unsubscribed': 'var(--admin-warning)',
  'competitor': 'var(--admin-purple)',
}

function SectionIcon({ children }: { children: React.ReactNode }) {
  return (
    <div
      className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
      style={{ background: 'rgba(20,184,166,0.1)', border: '1px solid rgba(20,184,166,0.15)' }}
    >
      {children}
    </div>
  )
}

export default function SettingsPage() {
  const [apiKey, setApiKey] = useState('')
  const [copied, setCopied] = useState(false)
  const [suppressionSearch, setSuppressionSearch] = useState('')
  const [suppressionInput, setSuppressionInput] = useState('')
  const [suppressionReason, setSuppressionReason] = useState('manual')
  const [suppressionList, setSuppressionList] = useState<SuppressionEntry[]>([])
  const [accounts, setAccounts] = useState<SendingAccount[]>(defaultAccounts)
  const [competitorDomains, setCompetitorDomains] = useState<string[]>([])
  const [newDomain, setNewDomain] = useState('')
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null)

  const maskedKey = apiKey
    ? `${'*'.repeat(Math.max(0, apiKey.length - 4))}${apiKey.slice(-4)}`
    : 'Not configured'

  const copyKey = useCallback(() => {
    if (apiKey) {
      navigator.clipboard.writeText(apiKey)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }, [apiKey])

  const addSuppression = () => {
    if (suppressionInput && !suppressionList.some((s) => s.email === suppressionInput)) {
      setSuppressionList([...suppressionList, { email: suppressionInput, reason: suppressionReason }])
      setSuppressionInput('')
    }
  }

  const removeSuppression = (email: string) => {
    if (confirmDelete === email) {
      setSuppressionList(suppressionList.filter((s) => s.email !== email))
      setConfirmDelete(null)
    } else {
      setConfirmDelete(email)
      setTimeout(() => setConfirmDelete(null), 3000)
    }
  }

  const toggleAccount = (email: string) => {
    setAccounts(accounts.map((a) =>
      a.email === email ? { ...a, enabled: !a.enabled } : a
    ))
  }

  const addCompetitorDomain = () => {
    if (newDomain && !competitorDomains.includes(newDomain)) {
      setCompetitorDomains([...competitorDomains, newDomain])
      setNewDomain('')
    }
  }

  const inputStyle = {
    backgroundColor: 'var(--admin-surface)',
    border: '1px solid var(--admin-border)',
    color: 'var(--admin-text)',
  }

  const focusHandler = (e: React.FocusEvent<HTMLInputElement>) => {
    e.currentTarget.style.borderColor = 'var(--admin-accent)'
    e.currentTarget.style.boxShadow = '0 0 0 3px rgba(20,184,166,0.1)'
  }
  const blurHandler = (e: React.FocusEvent<HTMLInputElement>) => {
    e.currentTarget.style.borderColor = 'var(--admin-border)'
    e.currentTarget.style.boxShadow = 'none'
  }

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl font-bold" style={{ color: 'var(--admin-text)' }}>
          Settings
        </h1>
        <p className="text-sm mt-1" style={{ color: 'var(--admin-text-muted)' }}>
          System configuration and integrations
        </p>
      </div>

      {/* Instantly API Config */}
      <div className="admin-glass p-5 space-y-4">
        <div className="flex items-center gap-3">
          <SectionIcon>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--admin-accent)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
              <path d="M7 11V7a5 5 0 0 1 10 0v4" />
            </svg>
          </SectionIcon>
          <h2 className="text-sm font-semibold" style={{ color: 'var(--admin-text)' }}>
            Instantly API Configuration
          </h2>
        </div>

        <div>
          <label className="block text-xs mb-1.5" style={{ color: 'var(--admin-text-muted)' }}>API Key</label>
          <div className="flex gap-2">
            <input
              type="password"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder="Enter Instantly API key..."
              className="flex-1 px-4 py-2 rounded-lg text-sm outline-none transition-all"
              style={inputStyle}
              onFocus={focusHandler}
              onBlur={blurHandler}
            />
            <button
              className="px-4 py-2 rounded-lg text-xs font-medium transition-all"
              style={{ background: 'var(--admin-gradient-accent)', color: '#000' }}
            >
              Save
            </button>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-xs" style={{ color: 'var(--admin-text-muted)' }}>Current:</span>
          <code
            className="text-xs px-2.5 py-1 rounded"
            style={{
              fontFamily: 'var(--font-dm-mono), monospace',
              backgroundColor: 'rgba(255,255,255,0.03)',
              color: 'var(--admin-text-secondary)',
              letterSpacing: '0.05em',
            }}
          >
            {maskedKey}
          </code>
          {apiKey && (
            <button
              onClick={copyKey}
              className="inline-flex items-center gap-1 text-xs px-2 py-1 rounded transition-all"
              style={{
                color: copied ? 'var(--admin-success)' : 'var(--admin-text-muted)',
                backgroundColor: 'rgba(255,255,255,0.03)',
              }}
            >
              {copied ? (
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><polyline points="20 6 9 17 4 12" /></svg>
              ) : (
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="9" y="9" width="13" height="13" rx="2" />
                  <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                </svg>
              )}
              {copied ? 'Copied' : 'Copy'}
            </button>
          )}
        </div>
      </div>

      {/* Sending Accounts */}
      <div className="admin-glass p-5 space-y-4">
        <div className="flex items-center gap-3">
          <SectionIcon>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--admin-accent)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
              <polyline points="22,6 12,13 2,6" />
            </svg>
          </SectionIcon>
          <h2 className="text-sm font-semibold" style={{ color: 'var(--admin-text)' }}>
            Sending Accounts
          </h2>
        </div>

        <div className="space-y-2">
          {accounts.map((account) => {
            const wc = warmupColors[account.warmupStatus]
            return (
              <div
                key={account.email}
                className="flex items-center justify-between p-3.5 rounded-xl transition-all"
                style={{
                  backgroundColor: 'rgba(255,255,255,0.02)',
                  border: '1px solid var(--admin-border)',
                }}
              >
                <div className="flex-1 min-w-0 mr-4">
                  <div className="text-sm font-medium truncate" style={{ color: 'var(--admin-text)' }}>{account.email}</div>
                  <div className="flex items-center gap-3 mt-1">
                    <span className="text-[10px]" style={{ color: 'var(--admin-text-muted)' }}>{account.domain}</span>
                    <span
                      className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-medium capitalize"
                      style={{ backgroundColor: wc.bg, color: wc.text }}
                    >
                      {account.warmupStatus}
                    </span>
                    <span className="text-[10px]" style={{ color: 'var(--admin-text-muted)' }}>
                      {account.dailyLimit}/day
                    </span>
                  </div>
                </div>

                {/* Toggle */}
                <button
                  onClick={() => toggleAccount(account.email)}
                  className="relative w-10 h-5 rounded-full transition-all shrink-0"
                  style={{
                    backgroundColor: account.enabled ? 'var(--admin-accent)' : 'rgba(100,116,139,0.3)',
                  }}
                >
                  <span
                    className="absolute top-0.5 w-4 h-4 rounded-full transition-all"
                    style={{
                      backgroundColor: '#fff',
                      left: account.enabled ? '22px' : '2px',
                    }}
                  />
                </button>
              </div>
            )
          })}
        </div>
      </div>

      {/* Suppression Management */}
      <div className="admin-glass p-5 space-y-4">
        <div className="flex items-center gap-3">
          <SectionIcon>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--admin-accent)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10" />
              <line x1="4.93" y1="4.93" x2="19.07" y2="19.07" />
            </svg>
          </SectionIcon>
          <h2 className="text-sm font-semibold" style={{ color: 'var(--admin-text)' }}>
            Suppression Management
          </h2>
        </div>

        {/* Search */}
        <div className="relative">
          <svg
            className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--admin-text-muted)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
          >
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <input
            type="text"
            value={suppressionSearch}
            onChange={(e) => setSuppressionSearch(e.target.value)}
            placeholder="Search suppression list..."
            className="w-full pl-9 pr-4 py-2 rounded-lg text-sm outline-none transition-all"
            style={inputStyle}
            onFocus={focusHandler}
            onBlur={blurHandler}
          />
        </div>

        {/* Add */}
        <div className="flex gap-2">
          <input
            type="email"
            value={suppressionInput}
            onChange={(e) => setSuppressionInput(e.target.value)}
            placeholder="Add email to suppression list..."
            className="flex-1 px-4 py-2 rounded-lg text-sm outline-none transition-all"
            style={inputStyle}
            onFocus={focusHandler}
            onBlur={blurHandler}
            onKeyDown={(e) => e.key === 'Enter' && addSuppression()}
          />
          <select
            value={suppressionReason}
            onChange={(e) => setSuppressionReason(e.target.value)}
            className="px-3 py-2 rounded-lg text-xs outline-none"
            style={inputStyle}
          >
            <option value="manual">Manual</option>
            <option value="bounced">Bounced</option>
            <option value="unsubscribed">Unsubscribed</option>
            <option value="competitor">Competitor</option>
          </select>
          <button
            onClick={addSuppression}
            className="px-4 py-2 rounded-lg text-xs font-medium transition-all"
            style={{ backgroundColor: 'rgba(239, 68, 68, 0.15)', color: 'var(--admin-error)', border: '1px solid var(--admin-error)' }}
          >
            + Add
          </button>
        </div>

        {/* List with AnimatePresence */}
        <div className="space-y-1">
          <AnimatePresence mode="popLayout">
            {suppressionList
              .filter((s) => !suppressionSearch || s.email.includes(suppressionSearch))
              .map((entry) => (
                <motion.div
                  key={entry.email}
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.2 }}
                  className="flex items-center justify-between p-2.5 rounded-lg"
                  style={{ backgroundColor: 'rgba(255,255,255,0.02)' }}
                >
                  <div className="flex items-center gap-3">
                    <span className="text-sm" style={{ color: 'var(--admin-text)' }}>{entry.email}</span>
                    <span
                      className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-medium capitalize"
                      style={{
                        backgroundColor: `${reasonColors[entry.reason] || 'var(--admin-text-muted)'}20`,
                        color: reasonColors[entry.reason] || 'var(--admin-text-muted)',
                      }}
                    >
                      {entry.reason}
                    </span>
                  </div>
                  <button
                    onClick={() => removeSuppression(entry.email)}
                    className="text-xs px-2.5 py-1 rounded transition-all font-medium"
                    style={{
                      color: confirmDelete === entry.email ? '#fff' : 'var(--admin-error)',
                      backgroundColor: confirmDelete === entry.email ? 'var(--admin-error)' : 'transparent',
                    }}
                  >
                    {confirmDelete === entry.email ? 'Confirm?' : 'Remove'}
                  </button>
                </motion.div>
              ))}
          </AnimatePresence>
          {suppressionList.length === 0 && (
            <p className="text-xs py-3 text-center" style={{ color: 'var(--admin-text-muted)' }}>
              No suppressed emails. Add addresses above.
            </p>
          )}
        </div>
      </div>

      {/* Competitor Domains */}
      <div className="admin-glass p-5 space-y-4">
        <div className="flex items-center gap-3">
          <SectionIcon>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--admin-accent)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
            </svg>
          </SectionIcon>
          <h2 className="text-sm font-semibold" style={{ color: 'var(--admin-text)' }}>
            Competitor Domains
          </h2>
        </div>

        <div className="flex gap-2">
          <input
            type="text"
            value={newDomain}
            onChange={(e) => setNewDomain(e.target.value)}
            placeholder="e.g. competitor.com"
            className="flex-1 px-4 py-2 rounded-lg text-sm outline-none transition-all"
            style={inputStyle}
            onFocus={focusHandler}
            onBlur={blurHandler}
            onKeyDown={(e) => e.key === 'Enter' && addCompetitorDomain()}
          />
          <button
            onClick={addCompetitorDomain}
            className="px-4 py-2 rounded-lg text-xs font-medium transition-all"
            style={{ backgroundColor: 'rgba(245, 158, 11, 0.15)', color: 'var(--admin-warning)', border: '1px solid var(--admin-warning)' }}
          >
            + Add
          </button>
        </div>

        <div className="flex flex-wrap gap-2">
          <AnimatePresence mode="popLayout">
            {competitorDomains.map((domain) => (
              <motion.span
                key={domain}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                transition={{ duration: 0.15 }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs"
                style={{ backgroundColor: 'rgba(245, 158, 11, 0.1)', color: 'var(--admin-warning)', border: '1px solid rgba(245,158,11,0.2)' }}
              >
                {domain}
                <button
                  onClick={() => setCompetitorDomains(competitorDomains.filter((d) => d !== domain))}
                  className="hover:text-white transition-colors ml-0.5"
                >
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                    <line x1="18" y1="6" x2="6" y2="18" />
                    <line x1="6" y1="6" x2="18" y2="18" />
                  </svg>
                </button>
              </motion.span>
            ))}
          </AnimatePresence>
          {competitorDomains.length === 0 && (
            <p className="text-xs" style={{ color: 'var(--admin-text-muted)' }}>
              No competitor domains configured.
            </p>
          )}
        </div>
      </div>
    </div>
  )
}
