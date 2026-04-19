'use client'

import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'

interface Prospect {
  name: string
  category: string
  city: string
  state: string
  phone: string
  affordability_tier: string
  estimated_deal_value_low: number
  estimated_deal_value_high: number
  preview_url: string
}

export default function ClaimPage() {
  const { id } = useParams() as { id: string }
  const [prospect, setProspect] = useState<Prospect | null>(null)
  const [submitted, setSubmitted] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [form, setForm] = useState({ name: '', email: '', phone: '', message: '' })

  useEffect(() => {
    fetch(`/api/gmaps/prospects/${id}`)
      .then(r => r.json())
      .then(d => setProspect(d))
      .catch(() => null)
  }, [id])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSubmitting(true)
    // Update prospect with contact info
    await fetch(`/api/gmaps/prospects/${id}`, {
      method: 'PUT',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ email: form.email, owner_name: form.name, status: 'won', notes: form.message }),
    })
    setSubmitted(true)
    setSubmitting(false)
  }

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #050509 0%, #0f172a 50%, #050509 100%)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '40px 20px',
      fontFamily: '-apple-system, BlinkMacSystemFont, Inter, sans-serif',
    }}>
      <div style={{ maxWidth: 560, width: '100%' }}>
        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: 40 }}>
          <div style={{
            display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
            width: 56, height: 56, borderRadius: '50%',
            background: 'linear-gradient(135deg, #14b8a6, #06b6d4)',
            marginBottom: 16,
          }}>
            <span style={{ fontSize: 20 }}>🌐</span>
          </div>
          <h1 style={{ color: '#e2e8f0', fontSize: 28, fontWeight: 800, margin: 0 }}>
            Claim Your Free Website
          </h1>
          {prospect && (
            <p style={{ color: '#94a3b8', marginTop: 8, fontSize: 15 }}>
              Built specifically for <strong style={{ color: '#14b8a6' }}>{prospect.name}</strong>
              {prospect.city ? ` in ${prospect.city}, ${prospect.state}` : ''}
            </p>
          )}
        </div>

        {submitted ? (
          <div style={{
            background: 'rgba(20,184,166,0.08)',
            border: '1px solid rgba(20,184,166,0.3)',
            borderRadius: 16,
            padding: 40,
            textAlign: 'center',
          }}>
            <div style={{ fontSize: 48, marginBottom: 16 }}>🎉</div>
            <h2 style={{ color: '#14b8a6', fontSize: 22, fontWeight: 700, margin: '0 0 8px' }}>
              We got it!
            </h2>
            <p style={{ color: '#94a3b8', margin: 0, lineHeight: 1.6 }}>
              Our team will reach out within 24 hours to get your website live.
              Check your email for next steps.
            </p>
          </div>
        ) : (
          <div style={{
            background: 'rgba(255,255,255,0.03)',
            border: '1px solid rgba(255,255,255,0.08)',
            borderRadius: 16,
            padding: 36,
            backdropFilter: 'blur(12px)',
          }}>
            {prospect && (
              <div style={{
                display: 'flex', gap: 12, marginBottom: 28,
                padding: '14px 18px',
                background: 'rgba(20,184,166,0.08)',
                border: '1px solid rgba(20,184,166,0.2)',
                borderRadius: 10,
              }}>
                <span style={{ fontSize: 20 }}>✅</span>
                <div>
                  <div style={{ color: '#14b8a6', fontSize: 13, fontWeight: 600, marginBottom: 2 }}>
                    Your website is ready
                  </div>
                  <div style={{ color: '#94a3b8', fontSize: 12 }}>
                    Full site, hosting included, live in 48 hours.
                    {prospect.preview_url && (
                      <> <a href={prospect.preview_url} target="_blank" style={{ color: '#06b6d4' }}>
                        View preview →
                      </a></>
                    )}
                  </div>
                </div>
              </div>
            )}

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {[
                { key: 'name', label: 'Your Name', type: 'text', placeholder: 'John Smith' },
                { key: 'email', label: 'Email Address', type: 'email', placeholder: 'john@yourbusiness.com' },
                { key: 'phone', label: 'Phone Number', type: 'tel', placeholder: '(555) 000-0000' },
              ].map(field => (
                <div key={field.key}>
                  <label style={{ display: 'block', color: '#94a3b8', fontSize: 12, fontWeight: 600, letterSpacing: '0.05em', textTransform: 'uppercase', marginBottom: 6 }}>
                    {field.label}
                  </label>
                  <input
                    type={field.type}
                    required
                    placeholder={field.placeholder}
                    value={form[field.key as keyof typeof form]}
                    onChange={e => setForm(f => ({ ...f, [field.key]: e.target.value }))}
                    style={{
                      width: '100%', padding: '12px 14px', borderRadius: 8,
                      background: 'rgba(255,255,255,0.05)',
                      border: '1px solid rgba(255,255,255,0.1)',
                      color: '#e2e8f0', fontSize: 14, outline: 'none',
                      boxSizing: 'border-box',
                    }}
                  />
                </div>
              ))}

              <div>
                <label style={{ display: 'block', color: '#94a3b8', fontSize: 12, fontWeight: 600, letterSpacing: '0.05em', textTransform: 'uppercase', marginBottom: 6 }}>
                  Anything to add? (optional)
                </label>
                <textarea
                  rows={3}
                  placeholder="Special requests, best time to call, questions..."
                  value={form.message}
                  onChange={e => setForm(f => ({ ...f, message: e.target.value }))}
                  style={{
                    width: '100%', padding: '12px 14px', borderRadius: 8,
                    background: 'rgba(255,255,255,0.05)',
                    border: '1px solid rgba(255,255,255,0.1)',
                    color: '#e2e8f0', fontSize: 14, outline: 'none', resize: 'vertical',
                    boxSizing: 'border-box', fontFamily: 'inherit',
                  }}
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                style={{
                  padding: '14px 24px',
                  background: 'linear-gradient(135deg, #14b8a6, #06b6d4)',
                  color: '#000', fontWeight: 700, fontSize: 15,
                  border: 'none', borderRadius: 10, cursor: submitting ? 'not-allowed' : 'pointer',
                  boxShadow: '0 0 32px rgba(20,184,166,0.3)',
                  opacity: submitting ? 0.7 : 1,
                  transition: 'all 0.2s',
                }}
              >
                {submitting ? 'Submitting...' : 'Claim My Website — Get It Live in 48 Hours'}
              </button>

              <p style={{ color: '#475569', fontSize: 11, textAlign: 'center', margin: 0 }}>
                No contracts. No monthly fees. One-time setup investment.
              </p>
            </form>
          </div>
        )}
      </div>
    </div>
  )
}
