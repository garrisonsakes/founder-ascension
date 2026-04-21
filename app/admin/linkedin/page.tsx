'use client'

import { useEffect, useState, useCallback } from 'react'

// ─── Types ──────────────────────────────────────────────────────────────────

interface LinkedInPost {
  id: string
  url?: string
  author_name: string
  author_handle?: string
  post_content: string
  likes: number
  comments: number
  reposts: number
  impressions?: number
  post_date?: string
  style_analysis?: Record<string, unknown>
  tags: string[]
  created_at: string
}

interface StyleProfile {
  id: string
  name: string
  description?: string
  post_count: number
  created_at: string
  analysis: {
    style_summary: string
    dominant_hook_types: string[]
    dominant_tone: string
    sentence_style: string
    uses_single_line_breaks: boolean
    uses_bullet_points: boolean
    uses_numbers_stats: boolean
    formatting_rules: string[]
    writing_rules: string[]
    common_opening_patterns: string[]
    common_closing_patterns: string[]
    top_power_words: string[]
  }
}

interface GeneratedPost {
  id: string
  post_type: string
  topic: string
  generated_content: string
  variant_index: number
  status: string
  created_at: string
}

// ─── Small shared components ─────────────────────────────────────────────────

function Spinner() {
  return (
    <div className="inline-block w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
  )
}

function Tag({ label }: { label: string }) {
  return (
    <span
      className="inline-block px-2 py-0.5 rounded text-[10px] font-medium"
      style={{ background: 'rgba(20,184,166,0.1)', color: 'var(--admin-accent)', border: '1px solid rgba(20,184,166,0.2)' }}
    >
      {label}
    </span>
  )
}

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false)
  const copy = () => {
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    })
  }
  return (
    <button
      onClick={copy}
      className="flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors"
      style={{ background: copied ? 'rgba(20,184,166,0.15)' : 'rgba(255,255,255,0.04)', color: copied ? 'var(--admin-accent)' : 'var(--admin-text-muted)', border: '1px solid rgba(255,255,255,0.06)' }}
    >
      {copied ? (
        <>
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><polyline points="20 6 9 17 4 12" /></svg>
          Copied
        </>
      ) : (
        <>
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" /><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" /></svg>
          Copy
        </>
      )}
    </button>
  )
}

// ─── Tab: Posts ──────────────────────────────────────────────────────────────

function PostsTab({
  posts,
  loading,
  selectedIds,
  onToggleSelect,
  onRefresh,
  onDelete,
}: {
  posts: LinkedInPost[]
  loading: boolean
  selectedIds: Set<string>
  onToggleSelect: (id: string) => void
  onRefresh: () => void
  onDelete: (id: string) => void
}) {
  const [showForm, setShowForm] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [form, setForm] = useState({
    post_content: '', author_name: '', url: '', likes: '', comments: '', reposts: '',
  })

  const handleSubmit = async () => {
    if (!form.post_content.trim()) return
    setSubmitting(true)
    try {
      await fetch('/api/linkedin/posts', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          post_content: form.post_content.trim(),
          author_name: form.author_name.trim(),
          url: form.url.trim() || undefined,
          likes: parseInt(form.likes) || 0,
          comments: parseInt(form.comments) || 0,
          reposts: parseInt(form.reposts) || 0,
        }),
      })
      setForm({ post_content: '', author_name: '', url: '', likes: '', comments: '', reposts: '' })
      setShowForm(false)
      onRefresh()
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <p className="text-sm" style={{ color: 'var(--admin-text-muted)' }}>
          {posts.length} posts in corpus
          {selectedIds.size > 0 && <span style={{ color: 'var(--admin-accent)' }}> · {selectedIds.size} selected</span>}
        </p>
        <button
          onClick={() => setShowForm(v => !v)}
          className="flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-all"
          style={{
            background: 'var(--admin-gradient-accent)',
            color: '#000',
            boxShadow: '0 0 20px -4px rgba(20,184,166,0.3)',
          }}
        >
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
            <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
          </svg>
          Add Post
        </button>
      </div>

      {/* Add form */}
      {showForm && (
        <div className="admin-glass p-5 space-y-4">
          <h3 className="text-sm font-semibold" style={{ color: 'var(--admin-text)' }}>Add LinkedIn Post</h3>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] uppercase tracking-wider mb-1.5" style={{ color: 'var(--admin-text-muted)' }}>Author Name</label>
              <input
                className="w-full px-3 py-2 rounded-lg text-sm bg-transparent border outline-none transition-colors"
                style={{ borderColor: 'var(--admin-border)', color: 'var(--admin-text)' }}
                placeholder="e.g. Justin Welsh"
                value={form.author_name}
                onChange={e => setForm(f => ({ ...f, author_name: e.target.value }))}
              />
            </div>
            <div>
              <label className="block text-[11px] uppercase tracking-wider mb-1.5" style={{ color: 'var(--admin-text-muted)' }}>Post URL (optional)</label>
              <input
                className="w-full px-3 py-2 rounded-lg text-sm bg-transparent border outline-none transition-colors"
                style={{ borderColor: 'var(--admin-border)', color: 'var(--admin-text)' }}
                placeholder="linkedin.com/posts/..."
                value={form.url}
                onChange={e => setForm(f => ({ ...f, url: e.target.value }))}
              />
            </div>
          </div>
          <div>
            <label className="block text-[11px] uppercase tracking-wider mb-1.5" style={{ color: 'var(--admin-text-muted)' }}>Post Content</label>
            <textarea
              className="w-full px-3 py-2.5 rounded-lg text-sm bg-transparent border outline-none transition-colors resize-none"
              style={{ borderColor: 'var(--admin-border)', color: 'var(--admin-text)', minHeight: 140, fontFamily: 'inherit' }}
              placeholder="Paste the full LinkedIn post text here..."
              value={form.post_content}
              onChange={e => setForm(f => ({ ...f, post_content: e.target.value }))}
            />
          </div>
          <div className="grid grid-cols-3 gap-3">
            {(['likes', 'comments', 'reposts'] as const).map(k => (
              <div key={k}>
                <label className="block text-[11px] uppercase tracking-wider mb-1.5" style={{ color: 'var(--admin-text-muted)' }}>{k}</label>
                <input
                  type="number"
                  className="w-full px-3 py-2 rounded-lg text-sm bg-transparent border outline-none"
                  style={{ borderColor: 'var(--admin-border)', color: 'var(--admin-text)' }}
                  placeholder="0"
                  value={form[k]}
                  onChange={e => setForm(f => ({ ...f, [k]: e.target.value }))}
                />
              </div>
            ))}
          </div>
          <div className="flex items-center gap-3 pt-1">
            <button
              onClick={handleSubmit}
              disabled={submitting || !form.post_content.trim()}
              className="flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold disabled:opacity-40 transition-all"
              style={{ background: 'var(--admin-gradient-accent)', color: '#000' }}
            >
              {submitting ? <Spinner /> : null}
              {submitting ? 'Analyzing...' : 'Add & Analyze'}
            </button>
            <button
              onClick={() => setShowForm(false)}
              className="px-4 py-2 rounded-lg text-xs transition-colors"
              style={{ color: 'var(--admin-text-muted)', border: '1px solid var(--admin-border)' }}
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Posts list */}
      {loading ? (
        <div className="text-center py-16" style={{ color: 'var(--admin-text-muted)' }}>
          <Spinner />
          <p className="text-sm mt-3">Loading posts...</p>
        </div>
      ) : posts.length === 0 ? (
        <div className="admin-glass flex flex-col items-center justify-center py-16 text-center">
          <div className="w-14 h-14 rounded-xl flex items-center justify-center mb-4" style={{ background: 'rgba(20,184,166,0.07)', border: '1px solid rgba(20,184,166,0.12)' }}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--admin-accent)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
              <rect x="2" y="9" width="4" height="12" /><circle cx="4" cy="4" r="2" />
            </svg>
          </div>
          <p className="text-sm font-medium mb-1" style={{ color: 'var(--admin-text)' }}>No posts yet</p>
          <p className="text-xs" style={{ color: 'var(--admin-text-muted)' }}>Paste top-performing LinkedIn posts to build your style corpus</p>
        </div>
      ) : (
        <div className="space-y-3">
          {posts.map(post => {
            const selected = selectedIds.has(post.id)
            const analysis = post.style_analysis as Record<string, string | boolean | number | string[]> | undefined
            const engagementScore = post.likes + post.comments * 3 + post.reposts * 5
            return (
              <div
                key={post.id}
                className="admin-glass p-4 transition-all duration-200"
                style={selected ? { borderColor: 'var(--admin-accent)', boxShadow: '0 0 0 1px rgba(20,184,166,0.3)' } : {}}
              >
                <div className="flex items-start gap-3">
                  {/* Checkbox */}
                  <button
                    onClick={() => onToggleSelect(post.id)}
                    className="mt-0.5 w-4 h-4 rounded flex items-center justify-center shrink-0 transition-all"
                    style={{
                      background: selected ? 'var(--admin-accent)' : 'transparent',
                      border: `1.5px solid ${selected ? 'var(--admin-accent)' : 'rgba(255,255,255,0.15)'}`,
                    }}
                  >
                    {selected && (
                      <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="#000" strokeWidth="3" strokeLinecap="round"><polyline points="20 6 9 17 4 12" /></svg>
                    )}
                  </button>

                  <div className="flex-1 min-w-0">
                    {/* Meta row */}
                    <div className="flex items-center gap-3 mb-2 flex-wrap">
                      {post.author_name && (
                        <span className="text-[11px] font-semibold" style={{ color: 'var(--admin-text)' }}>{post.author_name}</span>
                      )}
                      <div className="flex items-center gap-2 text-[10px]" style={{ color: 'var(--admin-text-muted)' }}>
                        <span>{post.likes.toLocaleString()} likes</span>
                        <span>·</span>
                        <span>{post.comments} comments</span>
                        {post.reposts > 0 && <><span>·</span><span>{post.reposts} reposts</span></>}
                      </div>
                      {analysis?.hook_type && <Tag label={String(analysis.hook_type)} />}
                      {analysis?.tone && <Tag label={String(analysis.tone)} />}
                      {analysis?.structure && <Tag label={String(analysis.structure)} />}
                    </div>

                    {/* Content preview */}
                    <p
                      className="text-xs leading-relaxed line-clamp-3"
                      style={{ color: 'var(--admin-text-muted)', whiteSpace: 'pre-line' }}
                    >
                      {post.post_content.slice(0, 300)}{post.post_content.length > 300 ? '...' : ''}
                    </p>

                    {/* Engagement bar */}
                    <div className="mt-3 flex items-center gap-3">
                      <div className="flex-1 h-1 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.04)' }}>
                        <div
                          className="h-full rounded-full"
                          style={{
                            width: `${Math.min((engagementScore / 5000) * 100, 100)}%`,
                            background: 'var(--admin-gradient-accent)',
                          }}
                        />
                      </div>
                      <span className="text-[10px] shrink-0" style={{ color: 'var(--admin-accent)' }}>
                        {engagementScore.toLocaleString()} eng
                      </span>
                      <button
                        onClick={() => onDelete(post.id)}
                        className="text-[10px] transition-colors hover:opacity-70"
                        style={{ color: 'rgba(239,68,68,0.6)' }}
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

// ─── Tab: Style Analysis ─────────────────────────────────────────────────────

function AnalysisTab({
  posts,
  profiles,
  selectedIds,
  loadingProfiles,
  onProfileCreated,
}: {
  posts: LinkedInPost[]
  profiles: StyleProfile[]
  selectedIds: Set<string>
  loadingProfiles: boolean
  onProfileCreated: () => void
}) {
  const [profileName, setProfileName] = useState('')
  const [analyzing, setAnalyzing] = useState(false)
  const [expandedProfile, setExpandedProfile] = useState<string | null>(null)
  const [deletingId, setDeletingId] = useState<string | null>(null)

  const handleCreateProfile = async () => {
    if (selectedIds.size < 3) return
    setAnalyzing(true)
    try {
      await fetch('/api/linkedin/analyze', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          post_ids: [...selectedIds],
          profile_name: profileName.trim() || undefined,
        }),
      })
      setProfileName('')
      onProfileCreated()
    } finally {
      setAnalyzing(false)
    }
  }

  const handleDelete = async (id: string) => {
    setDeletingId(id)
    try {
      await fetch(`/api/linkedin/style-profiles?id=${id}`, { method: 'DELETE' })
      onProfileCreated()
    } finally {
      setDeletingId(null)
    }
  }

  return (
    <div className="space-y-6">
      {/* Create profile from selected posts */}
      <div className="admin-glass p-5 space-y-4">
        <div>
          <h3 className="text-sm font-semibold mb-1" style={{ color: 'var(--admin-text)' }}>Create Style Profile</h3>
          <p className="text-xs" style={{ color: 'var(--admin-text-muted)' }}>
            Select 3+ posts from the Posts tab, then build a reusable style profile that Claude will use to generate new content.
          </p>
        </div>

        {selectedIds.size > 0 ? (
          <div className="flex items-center gap-2 p-3 rounded-lg" style={{ background: 'rgba(20,184,166,0.06)', border: '1px solid rgba(20,184,166,0.15)' }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--admin-accent)" strokeWidth="2" strokeLinecap="round"><polyline points="20 6 9 17 4 12" /></svg>
            <span className="text-xs font-medium" style={{ color: 'var(--admin-accent)' }}>
              {selectedIds.size} posts selected
            </span>
          </div>
        ) : (
          <div className="p-3 rounded-lg" style={{ background: 'rgba(255,255,255,0.02)', border: '1px dashed rgba(255,255,255,0.08)' }}>
            <p className="text-xs" style={{ color: 'var(--admin-text-muted)' }}>
              Go to Posts tab and check the posts you want to include (minimum 3).
            </p>
          </div>
        )}

        <div>
          <label className="block text-[11px] uppercase tracking-wider mb-1.5" style={{ color: 'var(--admin-text-muted)' }}>Profile Name</label>
          <input
            className="w-full px-3 py-2 rounded-lg text-sm bg-transparent border outline-none"
            style={{ borderColor: 'var(--admin-border)', color: 'var(--admin-text)' }}
            placeholder="e.g. Justin Welsh — Short-form Authority"
            value={profileName}
            onChange={e => setProfileName(e.target.value)}
          />
        </div>

        <button
          onClick={handleCreateProfile}
          disabled={selectedIds.size < 3 || analyzing}
          className="flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold disabled:opacity-40 transition-all"
          style={{ background: 'var(--admin-gradient-accent)', color: '#000' }}
        >
          {analyzing ? <Spinner /> : (
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="12" cy="12" r="3" /><path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42" /></svg>
          )}
          {analyzing ? `Analyzing ${selectedIds.size} posts...` : `Build Style Profile`}
        </button>
        {analyzing && (
          <p className="text-xs" style={{ color: 'var(--admin-text-muted)' }}>
            Claude is analyzing each post and synthesizing writing rules. This takes ~30–60 seconds.
          </p>
        )}
      </div>

      {/* Existing profiles */}
      <div>
        <h3 className="text-sm font-semibold mb-3" style={{ color: 'var(--admin-text)' }}>Style Profiles</h3>
        {loadingProfiles ? (
          <div className="text-center py-8" style={{ color: 'var(--admin-text-muted)' }}>
            <Spinner />
          </div>
        ) : profiles.length === 0 ? (
          <div className="admin-glass flex items-center justify-center py-10 text-center">
            <p className="text-xs" style={{ color: 'var(--admin-text-muted)' }}>No profiles yet. Build one above.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {profiles.map(p => {
              const open = expandedProfile === p.id
              return (
                <div key={p.id} className="admin-glass overflow-hidden">
                  {/* Profile header */}
                  <button
                    onClick={() => setExpandedProfile(open ? null : p.id)}
                    className="w-full flex items-center justify-between p-4 text-left transition-colors hover:bg-white/[0.01]"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0" style={{ background: 'rgba(20,184,166,0.1)', border: '1px solid rgba(20,184,166,0.2)' }}>
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--admin-accent)" strokeWidth="1.5" strokeLinecap="round"><path d="M12 20h9M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" /></svg>
                      </div>
                      <div>
                        <p className="text-sm font-semibold" style={{ color: 'var(--admin-text)' }}>{p.name}</p>
                        <p className="text-[11px]" style={{ color: 'var(--admin-text-muted)' }}>{p.post_count} posts · {new Date(p.created_at).toLocaleDateString()}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="flex gap-1.5 flex-wrap justify-end">
                        {p.analysis.dominant_hook_types?.slice(0, 2).map(h => <Tag key={h} label={h} />)}
                        {p.analysis.dominant_tone && <Tag label={p.analysis.dominant_tone} />}
                      </div>
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className={`transition-transform shrink-0 ${open ? 'rotate-180' : ''}`} style={{ color: 'var(--admin-text-muted)' }}><polyline points="6 9 12 15 18 9" /></svg>
                    </div>
                  </button>

                  {open && (
                    <div className="px-4 pb-4 space-y-4 border-t" style={{ borderColor: 'var(--admin-border)' }}>
                      <p className="text-xs leading-relaxed pt-3" style={{ color: 'var(--admin-text-muted)' }}>
                        {p.analysis.style_summary}
                      </p>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {p.analysis.writing_rules?.length > 0 && (
                          <div>
                            <p className="text-[10px] uppercase tracking-wider mb-2 font-semibold" style={{ color: 'var(--admin-accent)' }}>Writing Rules</p>
                            <ul className="space-y-1">
                              {p.analysis.writing_rules.map((r, i) => (
                                <li key={i} className="text-xs flex gap-2" style={{ color: 'var(--admin-text-muted)' }}>
                                  <span className="shrink-0" style={{ color: 'var(--admin-accent)' }}>·</span>
                                  {r}
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                        {p.analysis.formatting_rules?.length > 0 && (
                          <div>
                            <p className="text-[10px] uppercase tracking-wider mb-2 font-semibold" style={{ color: 'var(--admin-accent)' }}>Formatting Rules</p>
                            <ul className="space-y-1">
                              {p.analysis.formatting_rules.map((r, i) => (
                                <li key={i} className="text-xs flex gap-2" style={{ color: 'var(--admin-text-muted)' }}>
                                  <span className="shrink-0" style={{ color: 'var(--admin-accent)' }}>·</span>
                                  {r}
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                        {p.analysis.common_opening_patterns?.length > 0 && (
                          <div>
                            <p className="text-[10px] uppercase tracking-wider mb-2 font-semibold" style={{ color: 'var(--admin-accent)' }}>Opening Patterns</p>
                            <ul className="space-y-1">
                              {p.analysis.common_opening_patterns.map((r, i) => (
                                <li key={i} className="text-xs font-mono" style={{ color: 'var(--admin-text-muted)' }}>"{r}"</li>
                              ))}
                            </ul>
                          </div>
                        )}
                        {p.analysis.top_power_words?.length > 0 && (
                          <div>
                            <p className="text-[10px] uppercase tracking-wider mb-2 font-semibold" style={{ color: 'var(--admin-accent)' }}>Power Words</p>
                            <div className="flex flex-wrap gap-1.5">
                              {p.analysis.top_power_words.map(w => <Tag key={w} label={w} />)}
                            </div>
                          </div>
                        )}
                      </div>

                      <div className="flex justify-end pt-1">
                        <button
                          onClick={() => handleDelete(p.id)}
                          disabled={deletingId === p.id}
                          className="text-xs transition-colors"
                          style={{ color: 'rgba(239,68,68,0.5)' }}
                        >
                          {deletingId === p.id ? 'Deleting...' : 'Delete profile'}
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}

// ─── Tab: Generator ───────────────────────────────────────────────────────────

function GeneratorTab({ profiles }: { profiles: StyleProfile[] }) {
  const [topic, setTopic] = useState('')
  const [postType, setPostType] = useState<'offer' | 'value' | 'story' | 'authority'>('value')
  const [profileId, setProfileId] = useState('')
  const [variantCount, setVariantCount] = useState(3)
  const [generating, setGenerating] = useState(false)
  const [results, setResults] = useState<GeneratedPost[]>([])
  const [history, setHistory] = useState<GeneratedPost[]>([])
  const [loadingHistory, setLoadingHistory] = useState(true)
  const [updatingId, setUpdatingId] = useState<string | null>(null)

  useEffect(() => {
    fetch('/api/linkedin/generate?limit=20')
      .then(r => r.json())
      .then(d => setHistory(d.posts ?? []))
      .catch(() => {})
      .finally(() => setLoadingHistory(false))
  }, [])

  const handleGenerate = async () => {
    if (!topic.trim() || !profileId) return
    setGenerating(true)
    setResults([])
    try {
      const res = await fetch('/api/linkedin/generate', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ topic: topic.trim(), post_type: postType, style_profile_id: profileId, variant_count: variantCount }),
      })
      const data = await res.json()
      if (data.posts) {
        setResults(data.posts)
        setHistory(prev => [...data.posts, ...prev])
      }
    } finally {
      setGenerating(false)
    }
  }

  const handleApprove = async (id: string) => {
    setUpdatingId(id)
    try {
      await fetch('/api/linkedin/generate', {
        method: 'PATCH',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ id, status: 'approved' }),
      })
      const update = (posts: GeneratedPost[]) => posts.map(p => p.id === id ? { ...p, status: 'approved' } : p)
      setResults(update)
      setHistory(update)
    } finally {
      setUpdatingId(null)
    }
  }

  const postTypeOptions = [
    { value: 'value', label: 'Value', desc: 'Educate. Build authority. No sell.' },
    { value: 'offer', label: 'Offer', desc: 'Drive to $17 Biological Audit.' },
    { value: 'story', label: 'Story', desc: 'Transformation narrative. Build trust.' },
    { value: 'authority', label: 'Authority', desc: 'Contrarian. Mechanism belief.' },
  ] as const

  const displayPosts = results.length > 0 ? results : []

  return (
    <div className="space-y-6">
      {/* Generator form */}
      <div className="admin-glass p-5 space-y-5">
        <h3 className="text-sm font-semibold" style={{ color: 'var(--admin-text)' }}>Generate Posts</h3>

        {/* Style profile picker */}
        <div>
          <label className="block text-[11px] uppercase tracking-wider mb-1.5" style={{ color: 'var(--admin-text-muted)' }}>Style Profile</label>
          {profiles.length === 0 ? (
            <p className="text-xs" style={{ color: 'var(--admin-text-muted)' }}>No profiles yet. Build one in the Style Analysis tab first.</p>
          ) : (
            <select
              className="w-full px-3 py-2 rounded-lg text-sm border outline-none"
              style={{ background: 'rgba(255,255,255,0.03)', borderColor: 'var(--admin-border)', color: 'var(--admin-text)' }}
              value={profileId}
              onChange={e => setProfileId(e.target.value)}
            >
              <option value="">Select a style profile...</option>
              {profiles.map(p => (
                <option key={p.id} value={p.id}>{p.name} ({p.post_count} posts)</option>
              ))}
            </select>
          )}
        </div>

        {/* Post type */}
        <div>
          <label className="block text-[11px] uppercase tracking-wider mb-2" style={{ color: 'var(--admin-text-muted)' }}>Post Type</label>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
            {postTypeOptions.map(opt => (
              <button
                key={opt.value}
                onClick={() => setPostType(opt.value)}
                className="p-3 rounded-lg text-left transition-all"
                style={{
                  background: postType === opt.value ? 'rgba(20,184,166,0.08)' : 'rgba(255,255,255,0.02)',
                  border: `1px solid ${postType === opt.value ? 'rgba(20,184,166,0.35)' : 'var(--admin-border)'}`,
                }}
              >
                <p className="text-xs font-semibold mb-0.5" style={{ color: postType === opt.value ? 'var(--admin-accent)' : 'var(--admin-text)' }}>{opt.label}</p>
                <p className="text-[10px] leading-tight" style={{ color: 'var(--admin-text-muted)' }}>{opt.desc}</p>
              </button>
            ))}
          </div>
        </div>

        {/* Topic */}
        <div>
          <label className="block text-[11px] uppercase tracking-wider mb-1.5" style={{ color: 'var(--admin-text-muted)' }}>Topic / Angle</label>
          <textarea
            className="w-full px-3 py-2.5 rounded-lg text-sm bg-transparent border outline-none resize-none"
            style={{ borderColor: 'var(--admin-border)', color: 'var(--admin-text)', minHeight: 72 }}
            placeholder={
              postType === 'offer' ? "e.g. Founders ignoring their biology will hit a ceiling no business strategy can fix"
              : postType === 'value' ? "e.g. Why your cortisol crashes at 2pm and what that means for decision-making"
              : postType === 'story' ? "e.g. I ran 3 companies and nearly lost my mind before realizing my body was the bottleneck"
              : "e.g. Sleep optimization is a lie most biohackers sell — here's what actually works"
            }
            value={topic}
            onChange={e => setTopic(e.target.value)}
          />
        </div>

        {/* Variant count */}
        <div className="flex items-center gap-4">
          <div>
            <label className="block text-[11px] uppercase tracking-wider mb-1.5" style={{ color: 'var(--admin-text-muted)' }}>Variants</label>
            <div className="flex gap-1.5">
              {[1, 2, 3].map(n => (
                <button
                  key={n}
                  onClick={() => setVariantCount(n)}
                  className="w-8 h-8 rounded-lg text-xs font-semibold transition-all"
                  style={{
                    background: variantCount === n ? 'rgba(20,184,166,0.12)' : 'rgba(255,255,255,0.03)',
                    border: `1px solid ${variantCount === n ? 'rgba(20,184,166,0.4)' : 'var(--admin-border)'}`,
                    color: variantCount === n ? 'var(--admin-accent)' : 'var(--admin-text-muted)',
                  }}
                >
                  {n}
                </button>
              ))}
            </div>
          </div>

          <div className="flex-1" />

          <button
            onClick={handleGenerate}
            disabled={generating || !topic.trim() || !profileId}
            className="flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold disabled:opacity-40 transition-all"
            style={{ background: 'var(--admin-gradient-accent)', color: '#000', boxShadow: '0 0 20px -4px rgba(20,184,166,0.3)' }}
          >
            {generating ? <Spinner /> : (
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" /></svg>
            )}
            {generating ? `Generating ${variantCount} variants...` : 'Generate'}
          </button>
        </div>
      </div>

      {/* Generated results */}
      {displayPosts.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-sm font-semibold" style={{ color: 'var(--admin-text)' }}>Generated Variants</h3>
          {displayPosts.map((post, i) => (
            <div key={post.id} className="admin-glass p-5 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded" style={{ background: 'rgba(20,184,166,0.1)', color: 'var(--admin-accent)' }}>
                    Variant {i + 1}
                  </span>
                  <Tag label={post.post_type} />
                  {post.status === 'approved' && (
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded" style={{ background: 'rgba(34,197,94,0.1)', color: '#22c55e', border: '1px solid rgba(34,197,94,0.2)' }}>
                      Approved
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <CopyButton text={post.generated_content} />
                  {post.status !== 'approved' && (
                    <button
                      onClick={() => handleApprove(post.id)}
                      disabled={updatingId === post.id}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-all"
                      style={{ background: 'rgba(34,197,94,0.08)', color: '#22c55e', border: '1px solid rgba(34,197,94,0.15)' }}
                    >
                      {updatingId === post.id ? <Spinner /> : null}
                      Approve
                    </button>
                  )}
                </div>
              </div>
              <pre
                className="text-xs leading-relaxed whitespace-pre-wrap font-sans"
                style={{ color: 'var(--admin-text)', background: 'rgba(255,255,255,0.02)', padding: '12px 14px', borderRadius: 8, border: '1px solid rgba(255,255,255,0.04)' }}
              >
                {post.generated_content}
              </pre>
            </div>
          ))}
        </div>
      )}

      {/* History */}
      {!loadingHistory && history.length > 0 && displayPosts.length === 0 && (
        <div className="space-y-3">
          <h3 className="text-sm font-semibold" style={{ color: 'var(--admin-text)' }}>Recent Generations</h3>
          {history.slice(0, 9).map(post => (
            <div key={post.id} className="admin-glass p-4">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <Tag label={post.post_type} />
                  <span className="text-xs" style={{ color: 'var(--admin-text-muted)' }}>{post.topic.slice(0, 60)}{post.topic.length > 60 ? '...' : ''}</span>
                </div>
                <div className="flex items-center gap-2">
                  {post.status === 'approved' && (
                    <span className="text-[10px] font-semibold" style={{ color: '#22c55e' }}>✓ Approved</span>
                  )}
                  <CopyButton text={post.generated_content} />
                </div>
              </div>
              <p className="text-xs leading-relaxed line-clamp-2" style={{ color: 'var(--admin-text-muted)', whiteSpace: 'pre-line' }}>
                {post.generated_content.slice(0, 200)}...
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

// ─── Main Page ────────────────────────────────────────────────────────────────

type Tab = 'posts' | 'analysis' | 'generator'

export default function LinkedInPage() {
  const [tab, setTab] = useState<Tab>('posts')
  const [posts, setPosts] = useState<LinkedInPost[]>([])
  const [profiles, setProfiles] = useState<StyleProfile[]>([])
  const [loadingPosts, setLoadingPosts] = useState(true)
  const [loadingProfiles, setLoadingProfiles] = useState(true)
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set())

  const fetchPosts = useCallback(async () => {
    setLoadingPosts(true)
    try {
      const res = await fetch('/api/linkedin/posts?limit=100')
      const data = await res.json()
      setPosts(data.posts ?? [])
    } catch {
      setPosts([])
    } finally {
      setLoadingPosts(false)
    }
  }, [])

  const fetchProfiles = useCallback(async () => {
    setLoadingProfiles(true)
    try {
      const res = await fetch('/api/linkedin/style-profiles')
      const data = await res.json()
      setProfiles(data.profiles ?? [])
    } catch {
      setProfiles([])
    } finally {
      setLoadingProfiles(false)
    }
  }, [])

  useEffect(() => {
    fetchPosts()
    fetchProfiles()
  }, [fetchPosts, fetchProfiles])

  const toggleSelect = (id: string) => {
    setSelectedIds(prev => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const handleDelete = async (id: string) => {
    await fetch(`/api/linkedin/posts?id=${id}`, { method: 'DELETE' })
    setSelectedIds(prev => { const next = new Set(prev); next.delete(id); return next })
    fetchPosts()
  }

  const TABS: { id: Tab; label: string; count?: number }[] = [
    { id: 'posts', label: 'Posts', count: posts.length },
    { id: 'analysis', label: 'Style Analysis', count: profiles.length },
    { id: 'generator', label: 'Generator' },
  ]

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div>
        <h1 className="text-2xl font-bold" style={{ color: 'var(--admin-text)' }}>LinkedIn Content</h1>
        <p className="text-sm mt-1" style={{ color: 'var(--admin-text-muted)' }}>
          Model top-performing post styles and generate FA-branded content with Claude
        </p>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 p-1 rounded-xl" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.05)', width: 'fit-content' }}>
        {TABS.map(t => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className="flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-medium transition-all"
            style={tab === t.id ? {
              background: 'rgba(20,184,166,0.1)',
              color: 'var(--admin-accent)',
              border: '1px solid rgba(20,184,166,0.2)',
            } : {
              color: 'var(--admin-text-muted)',
              border: '1px solid transparent',
            }}
          >
            {t.label}
            {t.count !== undefined && t.count > 0 && (
              <span
                className="px-1.5 py-0.5 rounded text-[10px] font-bold"
                style={{
                  background: tab === t.id ? 'rgba(20,184,166,0.2)' : 'rgba(255,255,255,0.06)',
                  color: tab === t.id ? 'var(--admin-accent)' : 'var(--admin-text-muted)',
                }}
              >
                {t.count}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Tab content */}
      {tab === 'posts' && (
        <PostsTab
          posts={posts}
          loading={loadingPosts}
          selectedIds={selectedIds}
          onToggleSelect={toggleSelect}
          onRefresh={fetchPosts}
          onDelete={handleDelete}
        />
      )}
      {tab === 'analysis' && (
        <AnalysisTab
          posts={posts}
          profiles={profiles}
          selectedIds={selectedIds}
          loadingProfiles={loadingProfiles}
          onProfileCreated={() => { fetchProfiles(); fetchPosts() }}
        />
      )}
      {tab === 'generator' && (
        <GeneratorTab profiles={profiles} />
      )}
    </div>
  )
}
