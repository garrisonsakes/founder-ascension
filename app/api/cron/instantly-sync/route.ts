import { NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'
import { getCampaignSummary } from '@/lib/outbound/instantly-client'

export const dynamic = 'force-dynamic'

/**
 * GET /api/cron/instantly-sync
 * Syncs campaign analytics from Instantly.ai for all tracked campaigns.
 */
export async function GET() {
  const { data: campaigns, error } = await supabaseAdmin
    .from('instantly_campaigns')
    .select('id, instantly_campaign_id')

  if (error) {
    console.error('[instantly-sync] Query error:', error)
    return NextResponse.json({ error: 'Query failed' }, { status: 500 })
  }

  if (!campaigns || campaigns.length === 0) {
    return NextResponse.json({ message: 'No campaigns to sync', synced: 0 })
  }

  let synced = 0
  let failed = 0
  const errors: string[] = []

  for (const campaign of campaigns) {
    try {
      const summary = await getCampaignSummary(campaign.instantly_campaign_id)

      await supabaseAdmin
        .from('instantly_campaigns')
        .update({
          sync_data: summary,
          last_synced_at: new Date().toISOString(),
        })
        .eq('id', campaign.id)

      synced++
    } catch (err) {
      failed++
      const msg = err instanceof Error ? err.message : String(err)
      errors.push(`${campaign.id}: ${msg}`)
      console.error(`[instantly-sync] Failed ${campaign.id}:`, msg)
    }
  }

  return NextResponse.json({
    total: campaigns.length,
    synced,
    failed,
    ...(errors.length > 0 && { errors }),
  })
}
