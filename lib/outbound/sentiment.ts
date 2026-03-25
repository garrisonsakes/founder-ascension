/**
 * AI-powered reply sentiment classification.
 * Categorizes email replies as positive, negative, or neutral.
 */

export type Sentiment = 'positive' | 'negative' | 'neutral' | 'out_of_office'

export interface SentimentResult {
  sentiment: Sentiment
  confidence: number
  reason: string
}

const ANTHROPIC_API_URL = 'https://api.anthropic.com/v1/messages'

/**
 * Classify the sentiment of an email reply.
 * Uses Claude Haiku for speed and cost.
 */
export async function classifyReply(replyBody: string): Promise<SentimentResult> {
  const apiKey = process.env.ANTHROPIC_API_KEY
  if (!apiKey) {
    return { sentiment: 'neutral', confidence: 0, reason: 'No API key configured' }
  }

  // Quick heuristic checks before calling AI
  const lower = replyBody.toLowerCase()
  if (lower.includes('out of office') || lower.includes('on vacation') || lower.includes('auto-reply')) {
    return { sentiment: 'out_of_office', confidence: 0.95, reason: 'Auto-reply detected' }
  }
  if (lower.includes('unsubscribe') || lower.includes('remove me') || lower.includes('stop emailing')) {
    return { sentiment: 'negative', confidence: 0.95, reason: 'Unsubscribe request' }
  }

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
        messages: [{
          role: 'user',
          content: `Classify this email reply into exactly one category. Reply with ONLY a JSON object: {"sentiment":"positive"|"negative"|"neutral"|"out_of_office","confidence":0.0-1.0,"reason":"brief explanation"}

positive = interested in learning more, wants to book a call, asks questions about the offer
negative = not interested, asks to stop, hostile, or says no
neutral = acknowledges but no clear intent, asks a tangential question
out_of_office = auto-reply, vacation notice, delivery failure

Reply to classify:
"""
${replyBody.slice(0, 500)}
"""`,
        }],
      }),
    })

    if (!res.ok) return { sentiment: 'neutral', confidence: 0, reason: 'API error' }
    const data = await res.json()
    const text = data.content?.[0]?.text ?? ''

    try {
      const parsed = JSON.parse(text)
      return {
        sentiment: parsed.sentiment ?? 'neutral',
        confidence: parsed.confidence ?? 0.5,
        reason: parsed.reason ?? 'AI classification',
      }
    } catch {
      return { sentiment: 'neutral', confidence: 0.3, reason: 'Parse error' }
    }
  } catch {
    return { sentiment: 'neutral', confidence: 0, reason: 'Network error' }
  }
}
