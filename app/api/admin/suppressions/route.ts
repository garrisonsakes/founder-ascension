import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'
import { addSuppression, removeSuppression } from '@/lib/outbound/suppression'
import { z } from 'zod'

export const dynamic = 'force-dynamic'

/** GET /api/admin/suppressions — list all suppressions */
export async function GET(req: NextRequest) {
  const page = parseInt(req.nextUrl.searchParams.get('page') ?? '1')
  const limit = Math.min(parseInt(req.nextUrl.searchParams.get('limit') ?? '50'), 200)
  const from = (page - 1) * limit
  const to = from + limit - 1

  const { data, count, error } = await supabaseAdmin
    .from('outbound_suppressions')
    .select('*', { count: 'exact' })
    .order('created_at', { ascending: false })
    .range(from, to)

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })

  return NextResponse.json({ suppressions: data, total: count ?? 0, page, limit })
}

const AddSchema = z.object({
  email: z.string().email(),
  reason: z.string().min(1),
  source: z.string().optional(),
})

/** POST /api/admin/suppressions — add suppression */
export async function POST(req: NextRequest) {
  const body = await req.json()
  const parsed = AddSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })
  }

  await addSuppression(parsed.data.email, parsed.data.reason, parsed.data.source)
  return NextResponse.json({ success: true }, { status: 201 })
}

const RemoveSchema = z.object({
  email: z.string().email(),
})

/** DELETE /api/admin/suppressions — remove suppression */
export async function DELETE(req: NextRequest) {
  const body = await req.json()
  const parsed = RemoveSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })
  }

  await removeSuppression(parsed.data.email)
  return NextResponse.json({ success: true })
}
