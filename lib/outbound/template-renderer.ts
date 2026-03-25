import type { OutboundLead } from './types'
import { REVENUE_TIER_LABELS } from './constants'

/**
 * Render an email template with lead-specific variable substitution.
 */
export function renderTemplate(
  template: string,
  lead: Partial<OutboundLead>,
  extras?: Record<string, string>,
): string {
  const vars: Record<string, string> = {
    '{{firstName}}': lead.first_name ?? 'there',
    '{{lastName}}': lead.last_name ?? '',
    '{{company}}': lead.company ?? 'your company',
    '{{title}}': lead.title ?? '',
    '{{industry}}': lead.industry ?? '',
    '{{revenue_tier}}': lead.revenue_tier ? (REVENUE_TIER_LABELS[lead.revenue_tier] ?? lead.revenue_tier) : '',
    '{{domain}}': lead.domain ?? '',
    '{{calendar_link}}': process.env.NEXT_PUBLIC_GHL_CALENDAR_URL ?? '',
    ...extras,
  }

  let rendered = template
  for (const [key, value] of Object.entries(vars)) {
    rendered = rendered.replaceAll(key, value)
  }

  return rendered
}

/**
 * Extract all {{variable}} names from a template string.
 */
export function extractVariables(template: string): string[] {
  const matches = template.match(/\{\{(\w+)\}\}/g)
  return [...new Set(matches ?? [])]
}

/**
 * Preview a template with sample data.
 */
export function previewTemplate(subject: string, body: string): { subject: string; body: string } {
  const sampleLead: Partial<OutboundLead> = {
    first_name: 'Alex',
    last_name: 'Thompson',
    company: 'ScaleUp Labs',
    title: 'Founder & CEO',
    industry: 'SaaS',
    revenue_tier: '3M_10M',
    domain: 'scaleuplabs.com',
  }

  return {
    subject: renderTemplate(subject, sampleLead, { '{{dynamic_first_line}}': 'Saw your recent Series A — congrats on the raise.', '{{pain_point}}': 'brain fog and energy crashes during the 2-4pm slump' }),
    body: renderTemplate(body, sampleLead, { '{{dynamic_first_line}}': 'Saw your recent Series A — congrats on the raise.', '{{pain_point}}': 'brain fog and energy crashes during the 2-4pm slump', '{{archetype_match}}': 'Depleted Driver' }),
  }
}
