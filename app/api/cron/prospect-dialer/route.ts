import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'
import { initiateWebsitePitchCall, initiateFollowUpCall } from '@/lib/voice/bland-client'

export const dynamic = 'force-dynamic'
export const maxDuration = 120

/** GET /api/cron/prospect-dialer
 *  Runs every 2 hours during business hours — calls 'site_ready' prospects.
 *  Also triggers follow-up calls for voicemails older than 24 hours.
 *  Respects daily call limits to avoid spam flags.
 */
export async function GET(req: NextRequest) {
  const key = req.headers.get('x-api-key')
  if (key !== process.env.INTERNAL_API_KEY) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  // Only call during business hours 9am-6pm local (UTC-5 to UTC-8 coverage = 14:00-00:00 UTC)
  const hour = new Date().getUTCHours()
  if (hour < 14 || hour > 23) {
    return NextResponse.json({ message: 'Outside calling hours', hour })
  }

  const results = { newCalls: 0, followUps: 0, errors: 0 }

  // 1. New calls: 'site_ready' prospects with a phone number, never called
  const { data: freshProspects } = await supabaseAdmin
    .from('gmaps_prospects')
    .select('id, name, phone')
    .eq('status', 'site_ready')
    .not('phone', 'is', null)
    .not('preview_url', 'is', null)
    .is('last_called_at', null)
    .order('affordability_score', { ascending: false })
    .limit(5) // Max 5 new calls per run

  for (const p of freshProspects ?? []) {
    try {
      await initiateWebsitePitchCall(p.id)
      results.newCalls++
      // Stagger calls — wait 30 seconds between each
      await new Promise(r => setTimeout(r, 30_000))
    } catch {
      results.errors++
    }
  }

  // 2. Follow-ups: voicemails older than 24h, not yet followed up
  const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString()
  const { data: voicemailProspects } = await supabaseAdmin
    .from('gmaps_prospects')
    .select('id, name, phone, call_outcome')
    .eq('call_outcome', 'voicemail')
    .lt('last_called_at', yesterday)
    .not('phone', 'is', null)
    .order('affordability_score', { ascending: false })
    .limit(3) // Max 3 follow-ups per run

  for (const p of voicemailProspects ?? []) {
    try {
      await initiateFollowUpCall(p.id, 'voicemail')
      results.followUps++
      await new Promise(r => setTimeout(r, 30_000))
    } catch {
      results.errors++
    }
  }

  return NextResponse.json(results)
}
