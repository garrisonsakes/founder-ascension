import { NextRequest, NextResponse } from 'next/server'
import { scoreAndUpdate } from '@/lib/outbound/lead-scorer'
import { z } from 'zod'

const BatchScoreSchema = z.object({
  lead_ids: z.array(z.string().uuid()).min(1).max(500),
})

/** POST /api/admin/leads/score — batch re-score leads */
export async function POST(req: NextRequest) {
  const body = await req.json()
  const parsed = BatchScoreSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })
  }

  const results: Array<{ id: string; scores?: Record<string, number>; error?: string }> = []

  for (const id of parsed.data.lead_ids) {
    try {
      const scores = await scoreAndUpdate(id)
      results.push({ id, scores: scores as any })
    } catch (err) {
      results.push({ id, error: err instanceof Error ? err.message : 'Unknown error' })
    }
  }

  const succeeded = results.filter(r => !r.error).length
  const failed = results.filter(r => r.error).length

  return NextResponse.json({ results, summary: { total: results.length, succeeded, failed } })
}
