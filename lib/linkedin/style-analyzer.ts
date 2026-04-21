const ANTHROPIC_API_URL = 'https://api.anthropic.com/v1/messages'

export interface PostStyleAnalysis {
  hook_type: 'bold_claim' | 'question' | 'story' | 'number' | 'controversy' | 'relatability' | 'direct_offer'
  hook_line: string
  structure: 'narrative' | 'list' | 'how_to' | 'case_study' | 'opinion' | 'observation'
  tone: 'commanding' | 'conversational' | 'vulnerable' | 'authoritative' | 'raw'
  sentence_style: 'punchy' | 'mixed' | 'long_form'
  avg_words_per_line: number
  uses_single_line_breaks: boolean
  uses_bullet_points: boolean
  uses_numbers_stats: boolean
  emotional_trigger: 'fomo' | 'urgency' | 'relatability' | 'authority' | 'curiosity' | 'transformation' | 'pain'
  cta_type: 'none' | 'soft_follow' | 'comment_engage' | 'dm_me' | 'link_click'
  cta_line: string
  post_length: 'short' | 'medium' | 'long'
  char_count: number
  has_story_arc: boolean
  opens_with_pattern: string
  closes_with_pattern: string
  power_words: string[]
  formatting_signature: string
}

export interface AggregatedStyleProfile {
  dominant_hook_types: string[]
  dominant_structure: string
  dominant_tone: string
  sentence_style: string
  avg_words_per_line: number
  uses_single_line_breaks: boolean
  uses_bullet_points: boolean
  uses_numbers_stats: boolean
  dominant_emotional_trigger: string
  dominant_cta_type: string
  avg_post_length: string
  common_opening_patterns: string[]
  common_closing_patterns: string[]
  top_power_words: string[]
  formatting_rules: string[]
  style_summary: string
  writing_rules: string[]
  post_count: number
}

async function callClaude(prompt: string, maxTokens: number): Promise<string> {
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
      max_tokens: maxTokens,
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

/** Analyze the style of a single LinkedIn post. */
export async function analyzePostStyle(postContent: string): Promise<PostStyleAnalysis> {
  const charCount = postContent.length
  const lines = postContent.split('\n').filter(l => l.trim())
  const avgWordsPerLine = Math.round(
    lines.reduce((sum, l) => sum + l.split(/\s+/).filter(Boolean).length, 0) / Math.max(lines.length, 1)
  )

  const prompt = `Analyze this LinkedIn post's writing style. Return ONLY valid JSON matching the schema below — no markdown, no explanation.

POST:
"""
${postContent}
"""

JSON schema:
{
  "hook_type": one of [bold_claim, question, story, number, controversy, relatability, direct_offer],
  "hook_line": "first 1-2 sentences verbatim",
  "structure": one of [narrative, list, how_to, case_study, opinion, observation],
  "tone": one of [commanding, conversational, vulnerable, authoritative, raw],
  "sentence_style": one of [punchy, mixed, long_form],
  "uses_single_line_breaks": true/false (does each sentence get its own line?),
  "uses_bullet_points": true/false,
  "uses_numbers_stats": true/false,
  "emotional_trigger": one of [fomo, urgency, relatability, authority, curiosity, transformation, pain],
  "cta_type": one of [none, soft_follow, comment_engage, dm_me, link_click],
  "cta_line": "last line or CTA verbatim, or empty string",
  "has_story_arc": true/false,
  "opens_with_pattern": "describe the opening pattern in 3-8 words",
  "closes_with_pattern": "describe the closing pattern in 3-8 words",
  "power_words": ["array", "of", "3-6", "high-impact", "words", "used"],
  "formatting_signature": "one sentence describing the unique formatting style"
}`

  const raw = await callClaude(prompt, 600)

  let parsed: Partial<PostStyleAnalysis> = {}
  try {
    const jsonMatch = raw.match(/\{[\s\S]*\}/)
    parsed = jsonMatch ? JSON.parse(jsonMatch[0]) : {}
  } catch {
    parsed = {}
  }

  return {
    hook_type: parsed.hook_type ?? 'bold_claim',
    hook_line: parsed.hook_line ?? '',
    structure: parsed.structure ?? 'opinion',
    tone: parsed.tone ?? 'conversational',
    sentence_style: parsed.sentence_style ?? 'mixed',
    avg_words_per_line: avgWordsPerLine,
    uses_single_line_breaks: parsed.uses_single_line_breaks ?? false,
    uses_bullet_points: parsed.uses_bullet_points ?? false,
    uses_numbers_stats: parsed.uses_numbers_stats ?? false,
    emotional_trigger: parsed.emotional_trigger ?? 'relatability',
    cta_type: parsed.cta_type ?? 'none',
    cta_line: parsed.cta_line ?? '',
    post_length: charCount < 500 ? 'short' : charCount < 1500 ? 'medium' : 'long',
    char_count: charCount,
    has_story_arc: parsed.has_story_arc ?? false,
    opens_with_pattern: parsed.opens_with_pattern ?? '',
    closes_with_pattern: parsed.closes_with_pattern ?? '',
    power_words: Array.isArray(parsed.power_words) ? parsed.power_words : [],
    formatting_signature: parsed.formatting_signature ?? '',
  }
}

/** Aggregate multiple post style analyses into a reusable style profile. */
export async function aggregateStyleProfile(
  analyses: PostStyleAnalysis[],
  postContents: string[],
  profileName: string,
): Promise<AggregatedStyleProfile> {
  const n = analyses.length

  // Frequency counts for categorical fields
  const freq = <T extends string>(field: keyof PostStyleAnalysis): string => {
    const counts: Record<string, number> = {}
    for (const a of analyses) {
      const v = String(a[field])
      counts[v] = (counts[v] ?? 0) + 1
    }
    return Object.entries(counts).sort((a, b) => b[1] - a[1])[0]?.[0] ?? ''
  }

  const topN = <T extends string>(field: keyof PostStyleAnalysis, count: number): string[] => {
    const counts: Record<string, number> = {}
    for (const a of analyses) {
      const v = String(a[field])
      counts[v] = (counts[v] ?? 0) + 1
    }
    return Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, count)
      .map(([k]) => k)
  }

  const allPowerWords = analyses.flatMap(a => a.power_words)
  const wordCounts: Record<string, number> = {}
  for (const w of allPowerWords) wordCounts[w.toLowerCase()] = (wordCounts[w.toLowerCase()] ?? 0) + 1
  const topPowerWords = Object.entries(wordCounts).sort((a, b) => b[1] - a[1]).slice(0, 12).map(([k]) => k)

  const avgWordsPerLine = Math.round(analyses.reduce((s, a) => s + a.avg_words_per_line, 0) / n)
  const useSingleBreaks = analyses.filter(a => a.uses_single_line_breaks).length > n / 2
  const useBullets = analyses.filter(a => a.uses_bullet_points).length > n / 2
  const useStats = analyses.filter(a => a.uses_numbers_stats).length > n / 2

  const openingPatterns = [...new Set(analyses.map(a => a.opens_with_pattern).filter(Boolean))]
  const closingPatterns = [...new Set(analyses.map(a => a.closes_with_pattern).filter(Boolean))]

  // Ask Claude to synthesize concrete writing rules from the full corpus
  const samplePosts = postContents.slice(0, Math.min(8, postContents.length)).join('\n\n---\n\n')

  const prompt = `You are a copywriting coach. Analyze these ${n} high-performing LinkedIn posts and extract a precise style guide for replication.

POSTS:
"""
${samplePosts}
"""

QUANTITATIVE PATTERNS ALREADY DETECTED:
- Dominant hook type: ${topN('hook_type', 2).join(', ')}
- Dominant structure: ${freq('structure')}
- Dominant tone: ${freq('tone')}
- Sentence style: ${freq('sentence_style')} (avg ${avgWordsPerLine} words/line)
- Uses single-line-breaks: ${useSingleBreaks}
- Uses bullets: ${useBullets}
- Uses stats/numbers: ${useStats}
- Top emotional trigger: ${freq('emotional_trigger')}
- Common CTA style: ${freq('cta_type')}

Return ONLY valid JSON:
{
  "style_summary": "2-3 sentence description of the writing style a copywriter could immediately use",
  "formatting_rules": ["array of 4-6 concrete formatting rules", "e.g. 'Each sentence on its own line'"],
  "writing_rules": ["array of 6-8 rules", "e.g. 'Open with a one-line pattern interrupt'", "e.g. 'Never use jargon'"],
  "common_opening_patterns": ["3-4 specific hook formulas used", "e.g. 'I [did X]. Here's what happened:'"],
  "common_closing_patterns": ["2-3 specific CTA formulas", "e.g. 'Save this for when you need it.'"]
}`

  const raw = await callClaude(prompt, 800)
  let synthesized: Partial<{
    style_summary: string
    formatting_rules: string[]
    writing_rules: string[]
    common_opening_patterns: string[]
    common_closing_patterns: string[]
  }> = {}

  try {
    const jsonMatch = raw.match(/\{[\s\S]*\}/)
    synthesized = jsonMatch ? JSON.parse(jsonMatch[0]) : {}
  } catch {
    synthesized = {}
  }

  return {
    dominant_hook_types: topN('hook_type', 3),
    dominant_structure: freq('structure'),
    dominant_tone: freq('tone'),
    sentence_style: freq('sentence_style'),
    avg_words_per_line: avgWordsPerLine,
    uses_single_line_breaks: useSingleBreaks,
    uses_bullet_points: useBullets,
    uses_numbers_stats: useStats,
    dominant_emotional_trigger: freq('emotional_trigger'),
    dominant_cta_type: freq('cta_type'),
    avg_post_length: freq('post_length'),
    common_opening_patterns: synthesized.common_opening_patterns ?? openingPatterns.slice(0, 4),
    common_closing_patterns: synthesized.common_closing_patterns ?? closingPatterns.slice(0, 3),
    top_power_words: topPowerWords,
    formatting_rules: synthesized.formatting_rules ?? [],
    style_summary: synthesized.style_summary ?? `Style profile derived from ${n} posts.`,
    writing_rules: synthesized.writing_rules ?? [],
    post_count: n,
  }
}
