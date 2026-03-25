import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'

/** GET /api/admin/campaigns/[id] — campaign detail with stats */
export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params

  const { data, error } = await supabaseAdmin
    .from('outbound_campaigns')
    .select('*')
    .eq('id', id)
    .single()

  if (error) return NextResponse.json({ error: 'Campaign not found' }, { status: 404 })

  // Fetch sequence stats
  const { count: enrolledCount } = await supabaseAdmin
    .from('outbound_sequences')
    .select('*', { count: 'exact', head: true })
    .eq('campaign_id', id)

  const { count: activeCount } = await supabaseAdmin
    .from('outbound_sequences')
    .select('*', { count: 'exact', head: true })
    .eq('campaign_id', id)
    .eq('status', 'active')

  return NextResponse.json({
    campaign: data,
    stats: {
      enrolled: enrolledCount ?? 0,
      active_sequences: activeCount ?? 0,
    },
  })
}

/** PATCH /api/admin/campaigns/[id] — update campaign */
export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const body = await req.json()

  const { data, error } = await supabaseAdmin
    .from('outbound_campaigns')
    .update({ ...body, updated_at: new Date().toISOString() })
    .eq('id', id)
    .select()
    .single()

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json(data)
}

/** DELETE /api/admin/campaigns/[id] — delete campaign */
export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params

  const { error } = await supabaseAdmin.from('outbound_campaigns').delete().eq('id', id)
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })

  return NextResponse.json({ success: true })
}
