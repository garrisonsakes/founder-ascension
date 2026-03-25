import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'
import { LeadCreateSchema } from '@/lib/outbound/schemas'

export const dynamic = 'force-dynamic'

/** GET /api/admin/leads — list with pagination, search, filters */
export async function GET(req: NextRequest) {
  const url = req.nextUrl.searchParams
  const page = parseInt(url.get('page') ?? '1')
  const limit = Math.min(parseInt(url.get('limit') ?? '50'), 100)
  const search = url.get('search')
  const status = url.get('status')
  const source = url.get('source')
  const scoreMin = url.get('score_min')
  const scoreMax = url.get('score_max')

  const from = (page - 1) * limit
  const to = from + limit - 1

  let query = supabaseAdmin
    .from('outbound_leads')
    .select('*', { count: 'exact' })
    .order('created_at', { ascending: false })
    .range(from, to)

  if (search) {
    query = query.or(`email.ilike.%${search}%,first_name.ilike.%${search}%,last_name.ilike.%${search}%,company.ilike.%${search}%`)
  }
  if (status) query = query.eq('status', status)
  if (source) query = query.eq('source', source)
  if (scoreMin) query = query.gte('composite_score', parseInt(scoreMin))
  if (scoreMax) query = query.lte('composite_score', parseInt(scoreMax))

  const { data, count, error } = await query
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })

  return NextResponse.json({
    leads: data,
    total: count ?? 0,
    page,
    limit,
    totalPages: Math.ceil((count ?? 0) / limit),
  })
}

/** POST /api/admin/leads — create single lead */
export async function POST(req: NextRequest) {
  const body = await req.json()
  const parsed = LeadCreateSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })
  }

  const { data, error } = await supabaseAdmin
    .from('outbound_leads')
    .insert({ ...parsed.data, status: 'new' })
    .select()
    .single()

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json(data, { status: 201 })
}
