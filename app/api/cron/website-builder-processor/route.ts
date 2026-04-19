import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'
import { generateWebsite } from '@/lib/website-builder/generator'

export const dynamic = 'force-dynamic'
export const maxDuration = 300

/** GET /api/cron/website-builder-processor
 *  Runs every hour — picks up to 10 'scraped' prospects (highest score first)
 *  and generates their websites automatically.
 */
export async function GET(req: NextRequest) {
  const key = req.headers.get('x-api-key')
  if (key !== process.env.INTERNAL_API_KEY) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { data: prospects } = await supabaseAdmin
    .from('gmaps_prospects')
    .select('id, name')
    .eq('status', 'scraped')
    .order('affordability_score', { ascending: false })
    .limit(10)

  if (!prospects || prospects.length === 0) {
    return NextResponse.json({ message: 'No prospects to process', built: 0 })
  }

  const results = []
  for (const prospect of prospects) {
    try {
      const previewUrl = await generateWebsite(prospect.id)
      results.push({ id: prospect.id, name: prospect.name, previewUrl, success: true })
    } catch (err) {
      results.push({ id: prospect.id, name: prospect.name, error: String(err), success: false })
      // Reset status so it's retried next run
      await supabaseAdmin
        .from('gmaps_prospects')
        .update({ status: 'scraped' })
        .eq('id', prospect.id)
    }
  }

  const built = results.filter(r => r.success).length
  return NextResponse.json({ built, total: prospects.length, results })
}
