import { supabaseAdmin } from '@/lib/supabase'
import { COMPETITOR_DOMAINS } from './constants'

/** Check if an email is suppressed. Must be called before every send. */
export async function isSuppressed(email: string): Promise<boolean> {
  const domain = email.split('@')[1]

  // Check competitor domains
  if (COMPETITOR_DOMAINS.includes(domain)) return true

  // Check suppression table
  const { data } = await supabaseAdmin
    .from('outbound_suppressions')
    .select('id')
    .or(`email.eq.${email},domain.eq.${domain}`)
    .limit(1)

  return (data?.length ?? 0) > 0
}

/** Add an email to the global suppression list. */
export async function addSuppression(
  email: string,
  reason: string,
  source?: string,
): Promise<void> {
  const domain = email.split('@')[1]
  await supabaseAdmin.from('outbound_suppressions').upsert({
    email,
    domain,
    reason,
    source,
  }, { onConflict: 'email' })
}

/** Remove a suppression (for manual corrections). */
export async function removeSuppression(email: string): Promise<void> {
  await supabaseAdmin.from('outbound_suppressions').delete().eq('email', email)
}

/** Check suppression count for a batch of emails. Returns suppressed emails. */
export async function checkBatch(emails: string[]): Promise<Set<string>> {
  const { data } = await supabaseAdmin
    .from('outbound_suppressions')
    .select('email')
    .in('email', emails)

  const suppressed = new Set((data ?? []).map(d => d.email))

  // Also check competitor domains
  for (const email of emails) {
    const domain = email.split('@')[1]
    if (COMPETITOR_DOMAINS.includes(domain)) suppressed.add(email)
  }

  return suppressed
}
