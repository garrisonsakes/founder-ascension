import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'
import { z } from 'zod'
import type { CampaignStatus } from '@/lib/outbound/types'

const ActionSchema = z.object({
  action: z.enum(['start', 'pause', 'resume']),
})

const ACTION_STATUS_MAP: Record<string, CampaignStatus> = {
  start: 'active',
  pause: 'paused',
  resume: 'active',
}

const VALID_TRANSITIONS: Record<string, string[]> = {
  start: ['draft'],
  pause: ['active'],
  resume: ['paused'],
}

/** POST /api/admin/campaigns/[id]/actions — start, pause, or resume a campaign */
export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const body = await req.json()
  const parsed = ActionSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })
  }

  const { action } = parsed.data

  // Get current campaign
  const { data: campaign, error: fetchErr } = await supabaseAdmin
    .from('outbound_campaigns')
    .select('status')
    .eq('id', id)
    .single()

  if (fetchErr || !campaign) {
    return NextResponse.json({ error: 'Campaign not found' }, { status: 404 })
  }

  if (!VALID_TRANSITIONS[action].includes(campaign.status)) {
    return NextResponse.json(
      { error: `Cannot ${action} a campaign with status '${campaign.status}'` },
      { status: 422 },
    )
  }

  const newStatus = ACTION_STATUS_MAP[action]
  const updates: Record<string, unknown> = {
    status: newStatus,
    updated_at: new Date().toISOString(),
  }
  if (action === 'start') updates.started_at = new Date().toISOString()

  const { data, error } = await supabaseAdmin
    .from('outbound_campaigns')
    .update(updates)
    .eq('id', id)
    .select()
    .single()

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json(data)
}
