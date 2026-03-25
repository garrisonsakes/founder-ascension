/**
 * Slack webhook notification client.
 * Sends alerts to Slack for key outbound pipeline events.
 */

const SLACK_WEBHOOK_URL = process.env.SLACK_WEBHOOK_URL

export type SlackAlertType =
  | 'positive_reply'
  | 'call_booked'
  | 'bounce_spike'
  | 'circuit_breaker_open'
  | 'sequence_completed'
  | 'import_completed'
  | 'enrichment_completed'
  | 'error'

const EMOJI: Record<SlackAlertType, string> = {
  positive_reply: ':speech_balloon:',
  call_booked: ':calendar:',
  bounce_spike: ':warning:',
  circuit_breaker_open: ':rotating_light:',
  sequence_completed: ':white_check_mark:',
  import_completed: ':inbox_tray:',
  enrichment_completed: ':mag:',
  error: ':x:',
}

export async function sendSlackAlert(
  type: SlackAlertType,
  message: string,
  details?: Record<string, string | number>,
): Promise<void> {
  if (!SLACK_WEBHOOK_URL) return

  const blocks: unknown[] = [
    {
      type: 'section',
      text: {
        type: 'mrkdwn',
        text: `${EMOJI[type]} *${type.replace(/_/g, ' ').toUpperCase()}*\n${message}`,
      },
    },
  ]

  if (details && Object.keys(details).length > 0) {
    const fields = Object.entries(details).map(([k, v]) => ({
      type: 'mrkdwn',
      text: `*${k}:* ${v}`,
    }))
    blocks.push({ type: 'section', fields })
  }

  blocks.push({
    type: 'context',
    elements: [{ type: 'mrkdwn', text: `_${new Date().toISOString()}_` }],
  })

  try {
    await fetch(SLACK_WEBHOOK_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ blocks }),
    })
  } catch {
    // non-critical — don't throw
  }
}
