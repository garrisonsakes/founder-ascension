import { supabaseAdmin } from '@/lib/supabase'
import type { DashboardKPIs } from './types'

/** Fetch dashboard KPIs. */
export async function getDashboardKPIs(): Promise<DashboardKPIs> {
  const now = new Date()
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).toISOString()
  const weekStart = new Date(now.getTime() - 7 * 86400_000).toISOString()
  const monthStart = new Date(now.getTime() - 30 * 86400_000).toISOString()

  const [sentToday, sentWeek, sentMonth, repliedMonth, bouncedMonth, bookedWeek, bookedMonth, activeSeqs, pipelineLeads] = await Promise.all([
    supabaseAdmin.from('outbound_emails').select('*', { count: 'exact', head: true }).gte('sent_at', todayStart).not('sent_at', 'is', null),
    supabaseAdmin.from('outbound_emails').select('*', { count: 'exact', head: true }).gte('sent_at', weekStart).not('sent_at', 'is', null),
    supabaseAdmin.from('outbound_emails').select('*', { count: 'exact', head: true }).gte('sent_at', monthStart).not('sent_at', 'is', null),
    supabaseAdmin.from('outbound_emails').select('*', { count: 'exact', head: true }).gte('replied_at', monthStart).not('replied_at', 'is', null),
    supabaseAdmin.from('outbound_emails').select('*', { count: 'exact', head: true }).gte('bounced_at', monthStart).not('bounced_at', 'is', null),
    supabaseAdmin.from('outbound_booking_attribution').select('*', { count: 'exact', head: true }).gte('booked_at', weekStart),
    supabaseAdmin.from('outbound_booking_attribution').select('*', { count: 'exact', head: true }).gte('booked_at', monthStart),
    supabaseAdmin.from('outbound_sequences').select('*', { count: 'exact', head: true }).eq('status', 'active'),
    supabaseAdmin.from('outbound_leads').select('*', { count: 'exact', head: true }).neq('status', 'disqualified'),
  ])

  const totalSentMonth = sentMonth.count ?? 0
  const totalReplied = repliedMonth.count ?? 0
  const totalBounced = bouncedMonth.count ?? 0

  return {
    emailsSentToday: sentToday.count ?? 0,
    emailsSentWeek: sentWeek.count ?? 0,
    emailsSentMonth: totalSentMonth,
    replyRate: totalSentMonth > 0 ? totalReplied / totalSentMonth : 0,
    positiveReplyRate: 0, // requires manual tagging of positive replies
    callsBookedWeek: bookedWeek.count ?? 0,
    callsBookedMonth: bookedMonth.count ?? 0,
    bounceRate: totalSentMonth > 0 ? totalBounced / totalSentMonth : 0,
    activeSequences: activeSeqs.count ?? 0,
    pipelineLeads: pipelineLeads.count ?? 0,
  }
}

/** Get time series data for charts. */
export async function getTimeSeries(days: number = 30): Promise<Array<{
  date: string
  sent: number
  opened: number
  replied: number
  booked: number
}>> {
  const { data } = await supabaseAdmin
    .from('outbound_analytics')
    .select('*')
    .eq('period_type', 'daily')
    .order('period_date', { ascending: true })
    .limit(days)

  return (data ?? []).map(d => ({
    date: d.period_date,
    sent: d.emails_sent,
    opened: d.emails_opened,
    replied: d.emails_replied,
    booked: d.calls_booked,
  }))
}

/** Get conversion funnel data. */
export async function getFunnelData(): Promise<{
  sent: number
  opened: number
  replied: number
  positiveReplied: number
  booked: number
}> {
  const [sent, opened, replied, booked] = await Promise.all([
    supabaseAdmin.from('outbound_emails').select('*', { count: 'exact', head: true }).not('sent_at', 'is', null),
    supabaseAdmin.from('outbound_emails').select('*', { count: 'exact', head: true }).not('opened_at', 'is', null),
    supabaseAdmin.from('outbound_emails').select('*', { count: 'exact', head: true }).not('replied_at', 'is', null),
    supabaseAdmin.from('outbound_booking_attribution').select('*', { count: 'exact', head: true }),
  ])

  return {
    sent: sent.count ?? 0,
    opened: opened.count ?? 0,
    replied: replied.count ?? 0,
    positiveReplied: 0,
    booked: booked.count ?? 0,
  }
}
