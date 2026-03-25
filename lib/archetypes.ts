export type ArchetypeKey = 'DD' | 'FO' | 'HHP' | 'TA' | 'RO'

export interface Archetype {
  key: ArchetypeKey
  name: string
  shortName: string
  slug: string
  tagline: string
  corePattern: string
  gateHeadline: string
  freeInsightHook: string
  primaryFear: string
  coreMessage: string
  symptoms: string[]
}

export const ARCHETYPES: Record<ArchetypeKey, Archetype> = {
  DD: {
    key: 'DD',
    name: 'Depleted Driver',
    shortName: 'DD',
    slug: 'depleted-driver',
    tagline: 'HPA Axis Dysregulation',
    corePattern: 'HPA axis dysregulation / cortisol pattern disruption. Running on fumes. Still producing but the ceiling is closing.',
    primaryFear: 'The engine stops completely.',
    coreMessage: "You're not burnt out. You're biochemically bankrupt.",
    gateHeadline: "Your audit flagged critical HPA axis dysregulation. Here's what's running your system into the ground. and what reverses it.",
    freeInsightHook: "The HPA axis doesn't fail suddenly. it degrades in a predictable sequence. Your quiz pattern matches Stage 2: cortisol output is still measurable, but the diurnal rhythm is inverted. You're producing the right amount of cortisol at the wrong times. That's why the morning fog and the 2pm wall hit at the exact hours they do. It's not stress. It's a circadian cortisol mismatch. and it's addressable.",
    symptoms: [
      '2pm energy wall',
      'Sleep non-restorative',
      'Wired at night, foggy in morning',
      'Relying on caffeine to maintain output',
      'Recovery time increasing',
    ],
  },
  FO: {
    key: 'FO',
    name: 'Foggy Operator',
    shortName: 'FO',
    slug: 'foggy-operator',
    tagline: 'Cognitive Performance Degradation',
    corePattern: 'Cognitive decline as primary complaint. Decision fatigue, word retrieval gaps, focus degradation. Business is fine on paper, feels like running at 60%.',
    primaryFear: 'Getting dumber while competitors sharpen.',
    coreMessage: "Your brain isn't the problem. Your biology is stealing from it.",
    gateHeadline: "Your audit identified three biological mechanisms actively degrading your cognitive output. None of them showed up on your last blood panel.",
    freeInsightHook: "The specific mechanism degrading your cognitive output isn't visible on a standard metabolic panel. What your pattern indicates is a disruption in acetylcholine precursor availability combined with elevated neuroinflammation markers. Your brain isn't generating less intelligence. it's operating with reduced signal clarity. That's a different problem with a different solution than what most people in your position are targeting.",
    symptoms: [
      'Decision fatigue hitting earlier in the day',
      'Word retrieval gaps. searching for words mid-sentence',
      'Unable to hold context across long meetings',
      'Reduced pattern recognition vs. 3 years ago',
      'Brain fog that coffee doesn\'t fix',
    ],
  },
  HHP: {
    key: 'HHP',
    name: 'Hollow High Performer',
    shortName: 'HHP',
    slug: 'hollow-high-performer',
    tagline: 'Androgen Suppression',
    corePattern: 'Androgens suppressed / testosterone dysregulation. Low drive, flat affect, going through motions. Was hungry. now just... managed. Still looks successful. Internally disconnected.',
    primaryFear: "They've lost the thing that made them win.",
    coreMessage: "The drive didn't leave. It got suppressed.",
    gateHeadline: "Your audit detected suppressed androgen function at the root of what you're experiencing. This isn't a mindset problem.",
    freeInsightHook: "Testosterone suppression at your profile level typically presents with a specific marker pattern: total T in range, free T below optimal, SHBG elevated. The binding protein is the problem. not production. Most protocols target production. Yours requires targeting utilization. That's why standard optimization attempts haven't moved the needle.",
    symptoms: [
      'Ambition feels muted. you complete tasks but don\'t feel driven',
      'Competitiveness reduced vs. prior self',
      'Body composition shifting despite same protocols',
      'Libido and energy flat',
      'Nothing external explains why things feel different',
    ],
  },
  TA: {
    key: 'TA',
    name: 'Toxic Accumulator',
    shortName: 'TA',
    slug: 'toxic-accumulator',
    tagline: 'Environmental Load Dominant',
    corePattern: 'Environmental toxin load dominant. PFAS, heavy metals, mold, endocrine disruptors. Multiple vague symptoms no doctor connects. Has tried everything, nothing sticks.',
    primaryFear: 'Something is seriously wrong and no one can find it.',
    coreMessage: "It's not in your head. It's in your blood.",
    gateHeadline: "Your audit flagged an elevated environmental load pattern. This is why nothing you've tried has fully worked.",
    freeInsightHook: "The environmental load pattern in your results points to a specific interference mechanism: endocrine disruption via PFAS or heavy metal accumulation affecting receptor sensitivity rather than hormone production. This is why your standard bloodwork comes back normal. the markers being tested aren't the ones carrying the problem.",
    symptoms: [
      'Multiple unconnected symptoms',
      "Lab work comes back 'normal'",
      "Tried everything. protocols don't stick",
      'Geographic or lifestyle exposure factors present',
      'Low-grade inflammation that doesn\'t resolve',
    ],
  },
  RO: {
    key: 'RO',
    name: 'Recovering Optimizer',
    shortName: 'RO',
    slug: 'recovering-optimizer',
    tagline: 'Protocol Plateau',
    corePattern: 'Already health-aware. Knows peptides, bloodwork, possibly on TRT. Results plateaued. Something\'s off that current protocol isn\'t fixing. Not a skeptic. an unsatisfied buyer.',
    primaryFear: "They've hit their ceiling.",
    coreMessage: "You've built the foundation. Here's what's actually missing.",
    gateHeadline: "Your audit identified the specific gaps your current protocol isn't addressing. Here's what's keeping you below your ceiling.",
    freeInsightHook: "The gap in your current protocol is in the sequencing, not the design. Based on your responses, you're operating with incomplete upstream data — specifically around cortisol rhythm and thyroid function at the performance level. The protocol you've built is sound. It's running on the wrong foundation.",
    symptoms: [
      'Protocol has stopped producing results',
      'Added more variables, diminishing returns',
      'Something\'s still off despite doing everything right',
      'Looking for the next level, not the basics',
      'Has bloodwork but isn\'t sure how to read it at performance level',
    ],
  },
}

// Archetype-specific OTO opening hooks — personalize the first line of each OTO
export const ARCHETYPE_OTO_HOOKS: Record<ArchetypeKey, { oto1: string; oto2: string; oto3: string }> = {
  DD: {
    oto1: 'Your audit flagged cortisol pattern inversion. When you get your next blood panel, the standard cortisol test — a single morning draw — will look normal. Because it measures ONE point in a 24-hour cycle. Your issue is the PATTERN, not the level.',
    oto2: 'The HPA axis dysregulation driving your energy crashes doesn\'t respond to a single intervention. It\'s a system — and systems need architecture, not patches.',
    oto3: 'You now know the mechanism. You have the system. What separates founders who reverse HPA dysregulation from those who stall is a month-by-month implementation map.',
  },
  FO: {
    oto1: 'Your audit identified cognitive substrate depletion. Standard panels don\'t test acetylcholine precursors, homocysteine at performance level, or neuroinflammation markers like hs-CRP in context. Your doctor is running the right tests — for the wrong question.',
    oto2: 'Cognitive performance degradation has upstream causes that aren\'t visible on a standard panel. Fixing this requires addressing the substrate, the inflammation, and the neural architecture simultaneously.',
    oto3: 'Pattern recognition, deep work capacity, decision speed — restoring cognitive output requires precise sequencing. The 12-month map eliminates guesswork.',
  },
  HHP: {
    oto1: 'Your audit detected SHBG-driven androgen suppression. Your next testosterone panel will show total T in range. Your doctor will say you\'re fine. What they won\'t test: SHBG, free T by equilibrium dialysis, DHT, and the estrogen metabolites that reveal whether testosterone is actually reaching receptors.',
    oto2: 'The drive suppression you\'re experiencing isn\'t fixed by adding more testosterone. If SHBG is elevated, it\'s binding what you produce AND what you supplement. The system needs architecture, not volume.',
    oto3: 'Androgen optimization is a 12-month trajectory with specific phase gates. The difference between founders who restore their edge and those who plateau is implementation sequencing.',
  },
  TA: {
    oto1: 'Your audit flagged environmental load. Standard bloodwork doesn\'t include a single environmental marker — no PFAS, no heavy metals panel, no mycotoxin screen, no endocrine disruptor assay. The Bloodwork Decoder includes the exact markers that identify what your standard labs are missing.',
    oto2: 'Environmental detoxification isn\'t a single supplement or protocol. It\'s a phased system: identify the load, open the pathways, reduce ongoing exposure, then rebuild receptor sensitivity.',
    oto3: 'Detox protocols without a timeline fail. The 12-month map sequences load reduction, pathway activation, and receptor restoration in the exact order that produces lasting results.',
  },
  RO: {
    oto1: 'You already know more than your doctor about your labs. The Bloodwork Decoder isn\'t basics — it\'s the performance-level interpretation framework. The 27 markers most stacks miss, the cascade patterns that explain why your protocol plateaued.',
    oto2: 'Your protocol isn\'t wrong — it\'s incomplete. The Biological OS fills the gaps: cortisol rhythm optimization, thyroid at performance level, and the sequencing corrections that turn a good stack into a complete system.',
    oto3: 'You\'ve built the foundation. This is the calibration layer — the 12-month map that transforms a plateaued protocol into a progression sequence with measurable phase gates.',
  },
}

// Tie-break priority: TA first (hardest to win naturally), RO last (catch-all)
export const ARCHETYPE_PRIORITY: ArchetypeKey[] = ['TA', 'FO', 'HHP', 'DD', 'RO']

export function getArchetypeBySlug(slug: string): Archetype | undefined {
  return Object.values(ARCHETYPES).find(a => a.slug === slug)
}

export function getRouteForArchetype(key: ArchetypeKey): string {
  return `/gate/${ARCHETYPES[key].slug}`
}
