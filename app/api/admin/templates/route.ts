import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'
import { TemplateCreateSchema } from '@/lib/outbound/schemas'

export const dynamic = 'force-dynamic'

/** GET /api/admin/templates — list all templates */
export async function GET() {
  const { data, error } = await supabaseAdmin
    .from('outbound_templates')
    .select('*')
    .order('created_at', { ascending: false })

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ templates: data })
}

/** POST /api/admin/templates — create template */
export async function POST(req: NextRequest) {
  const body = await req.json()
  const parsed = TemplateCreateSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })
  }

  const { data, error } = await supabaseAdmin
    .from('outbound_templates')
    .insert({ ...parsed.data, is_active: true })
    .select()
    .single()

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json(data, { status: 201 })
}
