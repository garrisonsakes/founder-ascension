import type { AggregatedStyleProfile } from './style-analyzer'

const ANTHROPIC_API_URL = 'https://api.anthropic.com/v1/messages'

export type PostType = 'offer' | 'value' | 'story' | 'authority'

export interface GeneratedPost {
  content: string
  hook_line: string
  post_type: PostType
  topic: string
  variant_index: number
}

const FA_CONTEXT = `
ABOUT FOUNDER ASCENSION (FA):
FA is a biological optimization program for 7-8 figure founders. We identify and fix the specific biological bottleneck preventing peak performance. The 5 archetypes are:
- Depleted Driver (DD): HPA axis dysregulation — stress hormones chronically elevated, always "on," crashes hard
- Foggy Operator (FO): Cognitive degradation — brain fog, slow processing, verbal stumbling under pressure
- Hollow High Performer (HHP): Androgen suppression — testosterone/DHEA tanked from chronic stress, lost drive
- Toxic Accumulator (TA): Environmental toxin load — heavy metals, mold exposure, inflammatory burden
- Recovering Optimizer (RO): Protocol plateau — doing everything "right" but stuck; wrong inputs for their biology

PRODUCTS:
- $17 Biological Audit (entry: 60-second quiz → archetype reveal)
- $47 Performance Stack Guide (upsell)
- $97 Bloodwork Decoder
- $197 Biological OS
- $297 Protocol Vault

TARGET AUDIENCE: Founders doing $1M-$50M+ revenue experiencing energy crashes, brain fog, sleep disruption, hormonal decline, performance plateaus — despite "doing everything right."

BRAND VOICE: Direct, science-backed, no fluff. We speak to founders as high-performers who've optimized their business but ignored their biology. Urgency without hype. Results over theory.
`

const POST_TYPE_INSTRUCTIONS: Record<PostType, string> = {
  offer: `This is an OFFER post. Goal: drive readers to take the $17 Biological Audit quiz.
- Lead with pain/identity hook (not the product)
- Agitate the problem for 60% of the post
- Reveal the mechanism briefly
- CTA: one clean link or "DM me AUDIT" call
- NEVER sound like an ad. Sound like a founder sharing a discovery.`,

  value: `This is a VALUE post. Goal: educate + position FA as the authority. No direct sell.
- Teach one specific insight about biological optimization for founders
- Use specific numbers, mechanisms, or surprising facts
- End with a soft CTA: "Follow for more" or "Save this" — nothing transactional
- Build desire by making the reader feel understood`,

  story: `This is a STORY post. Goal: build trust through transformation narrative.
- Open with the moment of realization or rock bottom
- Detail the problem in a way the target audience FEELS
- Reveal the turn: what changed / what was discovered
- End with the lesson + soft pivot to FA's framework
- First person, emotionally resonant`,

  authority: `This is an AUTHORITY post. Goal: establish credibility and mechanism belief.
- Lead with a contrarian or counterintuitive claim
- Back it up with specifics (mechanisms, biology, real data)
- Position FA's approach as the evolved/correct view
- End with an insight that makes readers want more
- Confident, almost provocative tone`,
}

async function callClaude(prompt: string): Promise<string> {
  const apiKey = process.env.ANTHROPIC_API_KEY
  if (!apiKey) throw new Error('ANTHROPIC_API_KEY not set')

  const res = await fetch(ANTHROPIC_API_URL, {
    method: 'POST',
    headers: {
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
      'content-type': 'application/json',
    },
    body: JSON.stringify({
      model: 'claude-sonnet-4-6',
      max_tokens: 1200,
      messages: [{ role: 'user', content: prompt }],
    }),
  })

  if (!res.ok) {
    const err = await res.text()
    throw new Error(`Claude API error: ${err}`)
  }
  const data = await res.json()
  return (data.content?.[0]?.text ?? '').trim()
}

function buildStyleInstructions(profile: AggregatedStyleProfile): string {
  const rules = [
    ...profile.formatting_rules,
    ...profile.writing_rules,
    profile.uses_single_line_breaks ? 'Put each sentence or thought on its own line with a blank line between paragraphs.' : '',
    profile.uses_bullet_points ? 'Use bullet points or short list items where appropriate.' : 'No bullet points.',
    profile.uses_numbers_stats ? 'Include at least one specific number, stat, or data point.' : '',
    `Tone: ${profile.dominant_tone}`,
    `Sentence style: ${profile.sentence_style} (avg ~${profile.avg_words_per_line} words per line)`,
    `Emotional trigger to use: ${profile.dominant_emotional_trigger}`,
    `CTA style: ${profile.dominant_cta_type}`,
  ].filter(Boolean)

  const openings = profile.common_opening_patterns.length
    ? `OPENING PATTERNS TO DRAW FROM:\n${profile.common_opening_patterns.map(p => `- ${p}`).join('\n')}`
    : ''

  const closings = profile.common_closing_patterns.length
    ? `CLOSING PATTERNS TO DRAW FROM:\n${profile.common_closing_patterns.map(p => `- ${p}`).join('\n')}`
    : ''

  return `STYLE PROFILE: "${profile.dominant_hook_types.join(' / ')}" hooks, ${profile.dominant_structure} structure.
${profile.style_summary}

FORMATTING & WRITING RULES:
${rules.map(r => `• ${r}`).join('\n')}

${openings}
${closings}

POWER WORDS TO INCORPORATE (use 2-4): ${profile.top_power_words.slice(0, 8).join(', ')}`
}

/** Generate 3 variants of a LinkedIn post for a given topic and type. */
export async function generateLinkedInPosts(
  topic: string,
  postType: PostType,
  profile: AggregatedStyleProfile,
  variantCount = 3,
): Promise<GeneratedPost[]> {
  const styleInstructions = buildStyleInstructions(profile)
  const typeInstructions = POST_TYPE_INSTRUCTIONS[postType]

  const prompt = `You are a world-class LinkedIn copywriter for high-performance founders. Write ${variantCount} distinct LinkedIn post VARIANTS about the topic below, following the exact style profile and post type instructions.

${FA_CONTEXT}

TOPIC: ${topic}

POST TYPE INSTRUCTIONS:
${typeInstructions}

${styleInstructions}

OUTPUT FORMAT:
Return ONLY the ${variantCount} posts separated by this exact delimiter on its own line: ===VARIANT===
No labels, no numbering, no preamble. Just the post text for each variant.

CRITICAL:
- Do NOT use hashtags (they look try-hard in this niche)
- Do NOT use em-dashes (—) in obvious ways
- Do NOT start any post with "I"
- Make each variant meaningfully different: different hook, different angle, different structure
- Write for LinkedIn: line breaks matter, white space matters, the first line must stop the scroll`

  const raw = await callClaude(prompt)
  const variants = raw.split('===VARIANT===').map(s => s.trim()).filter(Boolean)

  return variants.slice(0, variantCount).map((content, i) => {
    const firstLine = content.split('\n').find(l => l.trim()) ?? ''
    return {
      content,
      hook_line: firstLine.trim(),
      post_type: postType,
      topic,
      variant_index: i,
    }
  })
}
