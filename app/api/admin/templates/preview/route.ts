import { NextRequest, NextResponse } from 'next/server'
import { previewTemplate } from '@/lib/outbound/template-renderer'
import { z } from 'zod'

const PreviewSchema = z.object({
  subject: z.string().min(1),
  body: z.string().min(1),
})

/** POST /api/admin/templates/preview — render template with sample data */
export async function POST(req: NextRequest) {
  const body = await req.json()
  const parsed = PreviewSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })
  }

  const preview = previewTemplate(parsed.data.subject, parsed.data.body)
  return NextResponse.json(preview)
}
