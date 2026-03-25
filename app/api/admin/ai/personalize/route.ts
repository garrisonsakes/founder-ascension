import { NextRequest, NextResponse } from 'next/server'
import { generateFirstLine } from '@/lib/outbound/ai-personalization'
import { z } from 'zod'

const PersonalizeSchema = z.object({
  first_name: z.string().optional(),
  last_name: z.string().optional(),
  company: z.string().optional(),
  title: z.string().optional(),
  industry: z.string().optional(),
  revenue_tier: z.string().optional(),
})

/** POST /api/admin/ai/personalize — generate personalized first line */
export async function POST(req: NextRequest) {
  const body = await req.json()
  const parsed = PersonalizeSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })
  }

  const firstLine = await generateFirstLine(parsed.data as any)

  if (!firstLine) {
    return NextResponse.json({ error: 'Failed to generate — check ANTHROPIC_API_KEY' }, { status: 500 })
  }

  return NextResponse.json({ first_line: firstLine })
}
