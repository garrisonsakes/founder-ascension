'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

interface SequenceStep {
  delay: number
  templateId: string
  templateName: string
}

export default function NewCampaignPage() {
  const router = useRouter()
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [steps, setSteps] = useState<SequenceStep[]>([])
  const [saving, setSaving] = useState(false)

  const addStep = () => {
    setSteps([...steps, { delay: steps.length === 0 ? 0 : 2, templateId: '', templateName: '' }])
  }

  const updateStep = (index: number, field: keyof SequenceStep, value: string | number) => {
    const updated = [...steps]
    updated[index] = { ...updated[index], [field]: value }
    setSteps(updated)
  }

  const removeStep = (index: number) => {
    setSteps(steps.filter((_, i) => i !== index))
  }

  const handleSubmit = async () => {
    setSaving(true)
    try {
      const res = await fetch('/api/admin/campaigns', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, description, steps }),
      })
      if (res.ok) {
        const data = await res.json()
        router.push(`/admin/campaigns/${data.id}`)
      }
    } catch {
      // handle error
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-2xl font-bold" style={{ color: 'var(--admin-text)' }}>
          New Campaign
        </h1>
        <p className="text-sm mt-1" style={{ color: 'var(--admin-text-muted)' }}>
          Create an outbound email sequence
        </p>
      </div>

      {/* Campaign Details */}
      <div className="space-y-4">
        <div>
          <label className="block text-xs font-medium uppercase tracking-wider mb-2" style={{ color: 'var(--admin-text-muted)' }}>
            Campaign Name
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Q1 Founder Outreach"
            className="w-full px-4 py-2.5 rounded-lg text-sm outline-none"
            style={{ backgroundColor: 'var(--admin-surface)', border: '1px solid var(--admin-border)', color: 'var(--admin-text)' }}
          />
        </div>

        <div>
          <label className="block text-xs font-medium uppercase tracking-wider mb-2" style={{ color: 'var(--admin-text-muted)' }}>
            Description
          </label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={3}
            placeholder="Describe the campaign goal and audience..."
            className="w-full px-4 py-2.5 rounded-lg text-sm outline-none resize-none"
            style={{ backgroundColor: 'var(--admin-surface)', border: '1px solid var(--admin-border)', color: 'var(--admin-text)' }}
          />
        </div>
      </div>

      {/* Sequence Steps */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-semibold uppercase tracking-wider" style={{ color: 'var(--admin-text-muted)' }}>
            Sequence Steps
          </h2>
          <button
            onClick={addStep}
            className="px-3 py-1.5 rounded-lg text-xs font-medium transition-colors"
            style={{ backgroundColor: 'rgba(20, 184, 166, 0.15)', color: 'var(--admin-accent)', border: '1px solid var(--admin-accent)' }}
          >
            + Add Step
          </button>
        </div>

        <div className="space-y-3">
          {steps.map((step, i) => (
            <div
              key={i}
              className="rounded-lg p-4 flex items-center gap-4"
              style={{ backgroundColor: 'var(--admin-surface)', border: '1px solid var(--admin-border)' }}
            >
              <span className="text-xs font-bold w-6 text-center" style={{ color: 'var(--admin-accent)' }}>
                {i + 1}
              </span>

              <div className="flex-1 flex items-center gap-3">
                <div className="flex items-center gap-2">
                  <label className="text-xs whitespace-nowrap" style={{ color: 'var(--admin-text-muted)' }}>
                    Delay (days):
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={step.delay}
                    onChange={(e) => updateStep(i, 'delay', parseInt(e.target.value) || 0)}
                    className="w-16 px-2 py-1 rounded text-sm text-center outline-none"
                    style={{ backgroundColor: 'rgba(255,255,255,0.05)', border: '1px solid var(--admin-border)', color: 'var(--admin-text)' }}
                  />
                </div>

                <div className="flex-1">
                  <select
                    value={step.templateId}
                    onChange={(e) => updateStep(i, 'templateId', e.target.value)}
                    className="w-full px-3 py-1.5 rounded text-sm outline-none"
                    style={{ backgroundColor: 'rgba(255,255,255,0.05)', border: '1px solid var(--admin-border)', color: 'var(--admin-text)' }}
                  >
                    <option value="">Select template...</option>
                    <option value="intro">Introduction Email</option>
                    <option value="followup-1">Follow-up #1</option>
                    <option value="followup-2">Follow-up #2</option>
                    <option value="breakup">Breakup Email</option>
                  </select>
                </div>
              </div>

              <button
                onClick={() => removeStep(i)}
                className="p-1 rounded transition-colors hover:bg-white/5"
                style={{ color: 'var(--admin-error)' }}
              >
                ✕
              </button>
            </div>
          ))}

          {steps.length === 0 && (
            <div className="text-center py-8 rounded-lg" style={{ backgroundColor: 'var(--admin-surface)', border: '1px dashed var(--admin-border)', color: 'var(--admin-text-muted)' }}>
              <p className="text-sm">No steps yet. Add your first sequence step.</p>
            </div>
          )}
        </div>
      </div>

      {/* Submit */}
      <div className="flex gap-3 pt-4">
        <button
          onClick={handleSubmit}
          disabled={!name || steps.length === 0 || saving}
          className="px-6 py-2.5 rounded-lg text-sm font-semibold transition-colors disabled:opacity-40"
          style={{ backgroundColor: 'var(--admin-accent)', color: '#000' }}
        >
          {saving ? 'Creating...' : 'Create Campaign'}
        </button>
        <button
          onClick={() => router.push('/admin/campaigns')}
          className="px-6 py-2.5 rounded-lg text-sm font-medium transition-colors"
          style={{ backgroundColor: 'var(--admin-surface)', color: 'var(--admin-text)', border: '1px solid var(--admin-border)' }}
        >
          Cancel
        </button>
      </div>
    </div>
  )
}
