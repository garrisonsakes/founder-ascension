import { NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'

export const dynamic = 'force-dynamic'

/**
 * GET /api/cron/outbound-analytics-rollup
 * Daily rollup: counts emails sent/opened/replied/bounced and bookings
 * for the previous day, inserts into outbound_analytics.
 */
export async function GET() {
  const now = new Date()
  const yesterday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1)
  const dayStart = yesterday.toISOString()
  const dayEnd = new Date(yesterday.getTime() + 86400_000).toISOString()

  // Count emails by status for the previous day
  const { data: emails } = await supabaseAdmin
    .from('outbound_emails')
    .select('status, campaign_id')
    .gte('created_at', dayStart)
    .lt('created_at', dayEnd)

  if (!emails || emails.length === 0) {
    return NextResponse.json({ message: 'No email activity for previous day', date: dayStart })
  }

  // Aggregate across all campaigns
  const campaignStats = new Map<string, {
    sent: number; opened: number; replied: number; bounced: number; clicked: number
  }>()

  for (const email of emails) {
    const cid = email.campaign_id ?? 'global'
    const stats = campaignStats.get(cid) ?? { sent: 0, opened: 0, replied: 0, bounced: 0, clicked: 0 }

    if (email.status === 'sent' || email.status === 'opened' || email.status === 'clicked' || email.status === 'replied') stats.sent++
    if (email.status === 'opened' || email.status === 'clicked' || email.status === 'replied') stats.opened++
    if (email.status === 'clicked' || email.status === 'replied') stats.clicked++
    if (email.status === 'replied') stats.replied++
    if (email.status === 'bounced') stats.bounced++

    campaignStats.set(cid, stats)
  }

  // Count bookings for the previous day
  const { data: bookings } = await supabaseAdmin
    .from('outbound_booking_attribution')
    .select('campaign_id')
    .gte('created_at', dayStart)
    .lt('created_at', dayEnd)

  const bookingCounts = new Map<string, number>()
  for (const b of bookings ?? []) {
    const cid = b.campaign_id ?? 'global'
    bookingCounts.set(cid, (bookingCounts.get(cid) ?? 0) + 1)
  }

  // Build rows for insertion
  const allCampaignIds = new Set([...campaignStats.keys(), ...bookingCounts.keys()])
  const rows = Array.from(allCampaignIds).map(campaignId => ({
    date: yesterday.toISOString().split('T')[0],
    campaign_id: campaignId === 'global' ? null : campaignId,
    emails_sent: campaignStats.get(campaignId)?.sent ?? 0,
    emails_opened: campaignStats.get(campaignId)?.opened ?? 0,
    emails_clicked: campaignStats.get(campaignId)?.clicked ?? 0,
    emails_replied: campaignStats.get(campaignId)?.replied ?? 0,
    emails_bounced: campaignStats.get(campaignId)?.bounced ?? 0,
    bookings: bookingCounts.get(campaignId) ?? 0,
  }))

  const { error } = await supabaseAdmin.from('outbound_analytics').insert(rows)

  if (error) {
    console.error('[outbound-analytics-rollup] Insert error:', error)
    return NextResponse.json({ error: 'Insert failed' }, { status: 500 })
  }

  return NextResponse.json({
    date: yesterday.toISOString().split('T')[0],
    campaigns: rows.length,
    totalEmails: emails.length,
    totalBookings: bookings?.length ?? 0,
  })
}
