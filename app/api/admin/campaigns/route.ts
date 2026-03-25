import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'
import { CampaignCreateSchema } from '@/lib/outbound/schemas'

export const dynamic = 'force-dynamic'

/** GET /api/admin/campaigns — list all campaigns */
export async function GET() {
  const { data, error } = await supabaseAdmin
    .from('outbound_campaigns')
    .select('*')
    .order('created_at', { ascending: false })

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ campaigns: data })
}

/** POST /api/admin/campaigns — create campaign */
export async function POST(req: NextRequest) {
  const body = await req.json()
  const parsed = CampaignCreateSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })
  }

  const { data, error } = await supabaseAdmin
    .from('outbound_campaigns')
    .insert({ ...parsed.data, status: 'draft' })
    .select()
    .single()

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json(data, { status: 201 })
}
