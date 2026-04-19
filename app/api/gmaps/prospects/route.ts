import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'

export const dynamic = 'force-dynamic'

/** GET /api/gmaps/prospects — paginated list with filters */
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const page = Math.max(1, parseInt(searchParams.get('page') ?? '1'))
  const limit = Math.min(100, parseInt(searchParams.get('limit') ?? '50'))
  const offset = (page - 1) * limit

  const status = searchParams.get('status')
  const tier = searchParams.get('tier')
  const city = searchParams.get('city')
  const state = searchParams.get('state')
  const search = searchParams.get('search')
  const sort = searchParams.get('sort') ?? 'affordability_score'
  const dir = searchParams.get('dir') === 'asc' ? true : false

  let query = supabaseAdmin
    .from('gmaps_prospects')
    .select('*', { count: 'exact' })
    .order(sort, { ascending: dir })
    .range(offset, offset + limit - 1)

  if (status && status !== 'all') query = query.eq('status', status)
  if (tier && tier !== 'all') query = query.eq('affordability_tier', tier)
  if (city) query = query.ilike('city', `%${city}%`)
  if (state) query = query.eq('state', state)
  if (search) query = query.ilike('name', `%${search}%`)

  const { data, error, count } = await query
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })

  return NextResponse.json({
    prospects: data,
    total: count ?? 0,
    page,
    limit,
    totalPages: Math.ceil((count ?? 0) / limit),
  })
}

/** POST /api/gmaps/prospects — manually add a prospect */
export async function POST(req: NextRequest) {
  const body = await req.json()
  const { place_id, name, phone, city, state, category } = body

  if (!name || !place_id) {
    return NextResponse.json({ error: 'name and place_id are required' }, { status: 400 })
  }

  const { data, error } = await supabaseAdmin
    .from('gmaps_prospects')
    .insert({ place_id, name, phone, city, state, category, status: 'scraped' })
    .select()
    .single()

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json(data, { status: 201 })
}
