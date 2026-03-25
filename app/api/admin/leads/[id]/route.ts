import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'

/** GET /api/admin/leads/[id] — single lead with sequence history */
export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params

  const [leadRes, seqRes] = await Promise.all([
    supabaseAdmin.from('outbound_leads').select('*').eq('id', id).single(),
    supabaseAdmin.from('outbound_sequences').select('*, outbound_emails(*)').eq('lead_id', id).order('enrolled_at', { ascending: false }),
  ])

  if (leadRes.error) return NextResponse.json({ error: 'Lead not found' }, { status: 404 })

  return NextResponse.json({ lead: leadRes.data, sequences: seqRes.data ?? [] })
}

/** PATCH /api/admin/leads/[id] — update lead */
export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const body = await req.json()

  const { data, error } = await supabaseAdmin
    .from('outbound_leads')
    .update({ ...body, updated_at: new Date().toISOString() })
    .eq('id', id)
    .select()
    .single()

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json(data)
}

/** DELETE /api/admin/leads/[id] — delete lead */
export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params

  const { error } = await supabaseAdmin.from('outbound_leads').delete().eq('id', id)
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })

  return NextResponse.json({ success: true })
}
