import type { OutboundLead } from './types'

const ANTHROPIC_API_URL = 'https://api.anthropic.com/v1/messages'

/** Generate a personalized first line for a lead using Claude. */
export async function generateFirstLine(lead: Partial<OutboundLead>): Promise<string> {
  const apiKey = process.env.ANTHROPIC_API_KEY
  if (!apiKey) return ''

  const prompt = `Generate a short, personalized email opening line (1 sentence, max 15 words) for cold outreach to:
- Name: ${lead.first_name} ${lead.last_name}
- Company: ${lead.company}
- Title: ${lead.title}
- Industry: ${lead.industry}
- Revenue: ${lead.revenue_tier}

The line should reference something specific about their company or role. Be conversational, not salesy. No emojis. No questions.`

  try {
    const res = await fetch(ANTHROPIC_API_URL, {
      method: 'POST',
      headers: {
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
        'content-type': 'application/json',
      },
      body: JSON.stringify({
        model: 'claude-haiku-4-5-20251001',
        max_tokens: 100,
        messages: [{ role: 'user', content: prompt }],
      }),
    })

    if (!res.ok) return ''
    const data = await res.json()
    return (data.content?.[0]?.text ?? '').trim()
  } catch {
    return ''
  }
}

/** Generate A/B subject line variants. */
export async function generateSubjectVariants(
  originalSubject: string,
  lead: Partial<OutboundLead>,
): Promise<string[]> {
  const apiKey = process.env.ANTHROPIC_API_KEY
  if (!apiKey) return [originalSubject]

  const prompt = `Generate 2 alternative subject lines for this cold email. Keep them short (5-8 words), no spam triggers, no ALL CAPS.

Original: "${originalSubject}"
Recipient: ${lead.first_name} at ${lead.company} (${lead.title})

Return only the 2 alternatives, one per line. No numbering, no quotes.`

  try {
    const res = await fetch(ANTHROPIC_API_URL, {
      method: 'POST',
      headers: {
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
        'content-type': 'application/json',
      },
      body: JSON.stringify({
        model: 'claude-haiku-4-5-20251001',
        max_tokens: 100,
        messages: [{ role: 'user', content: prompt }],
      }),
    })

    if (!res.ok) return [originalSubject]
    const data = await res.json()
    const lines = (data.content?.[0]?.text ?? '').split('\n').filter(Boolean)
    return [originalSubject, ...lines.slice(0, 2)]
  } catch {
    return [originalSubject]
  }
}

/** Identify likely pain points based on lead data. */
export async function identifyPainPoints(lead: Partial<OutboundLead>): Promise<string[]> {
  const apiKey = process.env.ANTHROPIC_API_KEY
  if (!apiKey) return []

  const prompt = `Based on this founder profile, identify 3 likely health/performance pain points that a high-performing ${lead.revenue_tier ?? ''} revenue founder in ${lead.industry ?? 'business'} would experience:
- Title: ${lead.title}
- Company size: ${lead.employee_count ?? 'unknown'} employees

Context: We sell biological audits and health optimization for founders. Common issues: energy crashes, brain fog, sleep disruption, stress-driven hormonal imbalances, performance plateaus.

Return 3 short pain point phrases (3-6 words each), one per line. No numbering.`

  try {
    const res = await fetch(ANTHROPIC_API_URL, {
      method: 'POST',
      headers: {
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
        'content-type': 'application/json',
      },
      body: JSON.stringify({
        model: 'claude-haiku-4-5-20251001',
        max_tokens: 100,
        messages: [{ role: 'user', content: prompt }],
      }),
    })

    if (!res.ok) return []
    const data = await res.json()
    return (data.content?.[0]?.text ?? '').split('\n').filter(Boolean).slice(0, 3)
  } catch {
    return []
  }
}
