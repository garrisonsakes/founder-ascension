import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'

export const dynamic = 'force-dynamic'

type Ctx = { params: Promise<{ id: string }> }

/** GET /api/gmaps/prospects/[id] */
export async function GET(_req: NextRequest, { params }: Ctx) {
  const { id } = await params
  const { data, error } = await supabaseAdmin
    .from('gmaps_prospects')
    .select('*, prospect_websites(*), voice_calls(*)')
    .eq('id', id)
    .single()

  if (error) return NextResponse.json({ error: error.message }, { status: 404 })
  return NextResponse.json(data)
}

/** PUT /api/gmaps/prospects/[id] */
export async function PUT(req: NextRequest, { params }: Ctx) {
  const { id } = await params
  const body = await req.json()

  const allowed = [
    'status', 'email', 'owner_name', 'phone', 'notes',
    'call_outcome', 'email_campaign_id', 'affordability_tier',
  ]
  const updates: Record<string, unknown> = {}
  for (const key of allowed) {
    if (key in body) updates[key] = body[key]
  }

  const { data, error } = await supabaseAdmin
    .from('gmaps_prospects')
    .update(updates)
    .eq('id', id)
    .select()
    .single()

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json(data)
}

/** DELETE /api/gmaps/prospects/[id] */
export async function DELETE(_req: NextRequest, { params }: Ctx) {
  const { id } = await params
  const { error } = await supabaseAdmin
    .from('gmaps_prospects')
    .delete()
    .eq('id', id)

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ success: true })
}
