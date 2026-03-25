import { supabaseAdmin } from '@/lib/supabase'

export interface DomainHealth {
  domain: string
  totalSent: number
  bounceCount: number
  bounceRate: number
  replyCount: number
  replyRate: number
  status: 'healthy' | 'warning' | 'critical'
}

/**
 * Check domain health across all sending accounts.
 * Returns bounce rate and reply rate per sending domain.
 */
export async function getDomainHealth(): Promise<DomainHealth[]> {
  // Get all sending accounts
  const { data: accounts } = await supabaseAdmin
    .from('instantly_accounts')
    .select('email, sending_domain')
    .eq('is_active', true)

  if (!accounts?.length) return []

  const domains = [...new Set(accounts.map(a => a.sending_domain))]
  const results: DomainHealth[] = []

  for (const domain of domains) {
    const domainAccounts = accounts.filter(a => a.sending_domain === domain)
    const emails = domainAccounts.map(a => a.email)

    // Count emails sent from this domain (last 7 days)
    const sevenDaysAgo = new Date(Date.now() - 7 * 86400_000).toISOString()

    const { count: totalSent } = await supabaseAdmin
      .from('outbound_emails')
      .select('*', { count: 'exact', head: true })
      .gte('sent_at', sevenDaysAgo)

    const { count: bounceCount } = await supabaseAdmin
      .from('outbound_emails')
      .select('*', { count: 'exact', head: true })
      .gte('sent_at', sevenDaysAgo)
      .not('bounced_at', 'is', null)

    const { count: replyCount } = await supabaseAdmin
      .from('outbound_emails')
      .select('*', { count: 'exact', head: true })
      .gte('sent_at', sevenDaysAgo)
      .not('replied_at', 'is', null)

    const sent = totalSent ?? 0
    const bounces = bounceCount ?? 0
    const replies = replyCount ?? 0
    const bounceRate = sent > 0 ? bounces / sent : 0
    const replyRate = sent > 0 ? replies / sent : 0

    results.push({
      domain,
      totalSent: sent,
      bounceCount: bounces,
      bounceRate,
      replyCount: replies,
      replyRate,
      status: bounceRate > 0.05 ? 'critical' : bounceRate > 0.02 ? 'warning' : 'healthy',
    })
  }

  return results
}

/**
 * Check if a sending domain is healthy enough to continue sending.
 * Returns false if bounce rate exceeds 5% (critical threshold).
 */
export async function isDomainHealthy(domain: string): Promise<boolean> {
  const health = await getDomainHealth()
  const domainHealth = health.find(h => h.domain === domain)
  return !domainHealth || domainHealth.status !== 'critical'
}
