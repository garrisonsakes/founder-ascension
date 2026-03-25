import { supabaseAdmin } from '@/lib/supabase'
import { ICP_WEIGHTS } from './constants'
import type { OutboundLead } from './types'

interface ScoreResult {
  icp_score: number
  engagement_score: number
  intent_score: number
  composite_score: number
}

/** Score a lead based on ICP match, engagement, and intent signals. */
export function scoreLead(lead: Partial<OutboundLead>, engagementData?: {
  opens: number
  clicks: number
  replies: number
}): ScoreResult {
  // ICP Score (0-100)
  const revenueScore = lead.revenue_tier
    ? (ICP_WEIGHTS.revenue_tier[lead.revenue_tier as keyof typeof ICP_WEIGHTS.revenue_tier] ?? 20)
    : 20

  const titleLower = (lead.title ?? '').toLowerCase()
  const roleKey = Object.keys(ICP_WEIGHTS.role_match).find(k => titleLower.includes(k)) ?? 'default'
  const roleScore = ICP_WEIGHTS.role_match[roleKey as keyof typeof ICP_WEIGHTS.role_match]

  const industryLower = (lead.industry ?? '').toLowerCase().replace(/\s+/g, '_')
  const industryKey = Object.keys(ICP_WEIGHTS.industry_match).find(k => industryLower.includes(k)) ?? 'default'
  const industryScore = ICP_WEIGHTS.industry_match[industryKey as keyof typeof ICP_WEIGHTS.industry_match]

  const icp_score = Math.round((revenueScore * 0.4) + (roleScore * 0.4) + (industryScore * 0.2))

  // Engagement Score (0-100)
  const engagement_score = engagementData
    ? Math.min(100, (engagementData.opens * 10) + (engagementData.clicks * 25) + (engagementData.replies * 50))
    : 0

  // Intent Score (0-100) — based on enrichment signals
  let intent_score = 0
  if (lead.recent_funding) intent_score += 30
  if ((lead.employee_count ?? 0) > 10) intent_score += 20
  if ((lead.tech_stack ?? []).length > 0) intent_score += 15
  if (lead.linkedin_url) intent_score += 10
  intent_score = Math.min(100, intent_score)

  // Composite (weighted average)
  const composite_score = Math.round((icp_score * 0.5) + (engagement_score * 0.3) + (intent_score * 0.2))

  return { icp_score, engagement_score, intent_score, composite_score }
}

/** Score and update a lead in the database. */
export async function scoreAndUpdate(leadId: string): Promise<ScoreResult> {
  const { data: lead } = await supabaseAdmin
    .from('outbound_leads')
    .select('*')
    .eq('id', leadId)
    .single()

  if (!lead) throw new Error(`Lead ${leadId} not found`)

  // Get engagement data from emails
  const { data: emails } = await supabaseAdmin
    .from('outbound_emails')
    .select('status')
    .eq('lead_id', leadId)

  const engagementData = {
    opens: (emails ?? []).filter(e => e.status === 'opened' || e.status === 'clicked' || e.status === 'replied').length,
    clicks: (emails ?? []).filter(e => e.status === 'clicked' || e.status === 'replied').length,
    replies: (emails ?? []).filter(e => e.status === 'replied').length,
  }

  const scores = scoreLead(lead, engagementData)

  await supabaseAdmin.from('outbound_leads')
    .update({ ...scores, status: lead.status === 'new' ? 'scored' : lead.status })
    .eq('id', leadId)

  return scores
}
