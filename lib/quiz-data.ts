import type { ArchetypeKey } from './archetypes'

export interface QuizOption {
  id: string
  text: string
  scores: Partial<Record<ArchetypeKey, number>>
  q9Tag?: string
}

export interface QuizQuestion {
  id: number
  category: string
  question: string
  subtitle: string
  options: QuizOption[]
  isEmailCapture?: boolean
}

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 1,
    category: 'ENERGY PATTERN',
    question: 'When you hit the afternoon, what\'s actually happening?',
    subtitle: 'Be honest — this one matters.',
    options: [
      { id: 'a', text: 'Hard wall — I\'m forcing it through caffeine or willpower', scores: { DD: 3, FO: 2 } },
      { id: 'b', text: 'Cognitive fog — I\'m present but not sharp', scores: { FO: 3, DD: 2 } },
      { id: 'c', text: 'Flat — I\'m functional but the drive just isn\'t there', scores: { HHP: 3, DD: 1 } },
      { id: 'd', text: 'Variable — some days fine, some days I can\'t explain the crash', scores: { TA: 3, DD: 2 } },
      { id: 'e', text: 'I manage it with systems but my baseline has dropped', scores: { RO: 3, FO: 1 } },
    ],
  },
  {
    id: 2,
    category: 'COGNITIVE FUNCTION',
    question: 'Compared to three years ago, how would you rate your cognitive performance?',
    subtitle: 'Not your output — your internal experience of thinking.',
    options: [
      { id: 'a', text: 'Significantly lower — I notice it in meetings and decisions', scores: { FO: 4, DD: 1 } },
      { id: 'b', text: 'About the same, but I\'m working harder to maintain it', scores: { DD: 3, FO: 2 } },
      { id: 'c', text: 'Lower, but I\'m not sure if it\'s biological or just the grind', scores: { RO: 2, FO: 2 } },
      { id: 'd', text: 'Hard to tell — my outputs are the same but it costs more', scores: { TA: 2, DD: 2 } },
      { id: 'e', text: 'I\'ve optimized around it but the ceiling is lower than it was', scores: { RO: 3, HHP: 1 } },
    ],
  },
  {
    id: 3,
    category: 'DRIVE & MOTIVATION',
    question: 'The drive that made you dangerous early in your career — where is it now?',
    subtitle: 'This is where most founders lie to themselves. Don\'t.',
    options: [
      { id: 'a', text: 'Still there but running on empty — I have to push for it', scores: { DD: 3, HHP: 1 } },
      { id: 'b', text: 'Muted. I care, but not the way I used to', scores: { HHP: 3, DD: 1 } },
      { id: 'c', text: 'Present in bursts but inconsistent — I can\'t predict it', scores: { TA: 2, DD: 2 } },
      { id: 'd', text: 'I\'ve been telling myself it\'s maturity, but something feels off', scores: { HHP: 3, RO: 1 } },
      { id: 'e', text: 'I\'m optimizing it like a metric — protocols, tracking, cycles', scores: { RO: 3, HHP: 1 } },
    ],
  },
  {
    id: 4,
    category: 'RECOVERY & SLEEP',
    question: 'How would you describe your sleep and recovery pattern?',
    subtitle: 'Sleep quality is the single most accurate proxy for biological age.',
    options: [
      { id: 'a', text: 'Sleep isn\'t restorative — I wake up and I\'m already tired', scores: { DD: 2, TA: 2 } },
      { id: 'b', text: 'I fall asleep fine but the quality has dropped — don\'t wake rested', scores: { DD: 2, HHP: 2 } },
      { id: 'c', text: 'Wired at night, foggy in the morning — rhythm is off', scores: { DD: 2, TA: 2 } },
      { id: 'd', text: 'Sleep is fine but recovery from training or stress is slower', scores: { HHP: 2, RO: 2 } },
      { id: 'e', text: 'It varies — some weeks good, others I can\'t explain the deficit', scores: { TA: 3, FO: 1 } },
    ],
  },
  {
    id: 5,
    category: 'PRIOR OPTIMIZATION',
    question: 'What have you already tried to address this?',
    subtitle: 'This shapes the specificity of your protocol recommendations.',
    options: [
      { id: 'a', text: 'Basic stuff — better sleep, less alcohol, more exercise', scores: { DD: 2, FO: 1 } },
      { id: 'b', text: 'Supplements, cold exposure, red light, the standard biohacking stack', scores: { RO: 2, TA: 1 } },
      { id: 'c', text: "Bloodwork with a doctor — labs came back 'normal'", scores: { TA: 3, FO: 2 } },
      { id: 'd', text: 'TRT, peptides, or other hormone work — results are plateaued', scores: { RO: 3, HHP: 2 } },
      { id: 'e', text: "I haven't addressed it directly — I've been managing around it", scores: { FO: 2, DD: 2 } },
    ],
  },
  {
    id: 6,
    category: 'BUSINESS TRAJECTORY',
    question: 'How would you describe the trajectory of your business vs. your personal performance?',
    subtitle: 'Performance drag shows up in the business before it shows up in the mirror.',
    options: [
      { id: 'a', text: "Business is growing but I'm not keeping pace with it", scores: { FO: 3, DD: 2 } },
      { id: 'b', text: "Business is plateauing and I think I'm part of the reason", scores: { HHP: 2, DD: 2 } },
      { id: 'c', text: "Business is solid but my edge has eroded — I'm managing, not leading", scores: { HHP: 3, FO: 1 } },
      { id: 'd', text: "Business is doing well but I'm running it at reduced capacity and I know it", scores: { DD: 2, TA: 2 } },
      { id: 'e', text: "I'm performing but I know there's another gear I can't access", scores: { RO: 3, FO: 1 } },
    ],
  },
  {
    id: 7,
    category: 'PHYSICAL MARKERS',
    question: 'Have you noticed changes in your physical performance or body composition?',
    subtitle: 'Physical changes are harder to rationalize away.',
    options: [
      { id: 'a', text: 'Yes — body comp has shifted despite not changing training or diet', scores: { HHP: 3, TA: 2 } },
      { id: 'b', text: 'Recovery is slower — takes more to maintain the same result', scores: { DD: 3, HHP: 1 } },
      { id: 'c', text: "Inflammation or low-grade soreness that doesn't fully resolve", scores: { TA: 3, DD: 1 } },
      { id: 'd', text: "Performance has dropped but I've attributed it to age or stress", scores: { DD: 2, HHP: 2 } },
      { id: 'e', text: "I'm tracking closely — numbers are okay but not where I want them", scores: { RO: 3, FO: 1 } },
    ],
  },
  {
    id: 8,
    category: 'ENVIRONMENTAL EXPOSURE',
    question: 'How would you characterize your environmental exposure and lifestyle?',
    subtitle: 'Your environment shapes your biology more than most protocols account for.',
    options: [
      { id: 'a', text: 'High travel, multiple time zones, variable sleep environments', scores: { DD: 3, FO: 1 } },
      { id: 'b', text: 'Urban environment, high stress, eating out frequently', scores: { TA: 3, DD: 1 } },
      { id: 'c', text: "I've had mold exposure or live/work in an older building", scores: { TA: 3, FO: 1 } },
      { id: 'd', text: "Clean environment but symptoms persist despite clean inputs", scores: { TA: 3, RO: 1 } },
      { id: 'e', text: "I've cleaned up lifestyle extensively — shouldn't be an issue", scores: { RO: 3, TA: 1 } },
    ],
  },
  {
    id: 9,
    category: 'IDENTITY WOUND',
    question: 'If this stays exactly as it is for another 12 months, what\'s the real cost?',
    subtitle: 'The close question. NEVER change this question.',
    options: [
      { id: 'a', text: "I've built something I'm too depleted to actually enjoy or scale", scores: { DD: 3, FO: 1 }, q9Tag: 'FA_Q9_FreedomWound' },
      { id: 'b', text: "I'm losing the edge that made me someone worth competing with", scores: { HHP: 3, RO: 1 }, q9Tag: 'FA_Q9_EdgeWound' },
      { id: 'c', text: "I won't build what I know I'm capable of — that's the real loss", scores: { FO: 2, DD: 2 }, q9Tag: 'FA_Q9_LegacyWound' },
      { id: 'd', text: "Every optimization I do is undermined by something I can't identify", scores: { TA: 3, RO: 1 }, q9Tag: 'FA_Q9_InvestmentWound' },
      { id: 'e', text: "I'll stop being the person I built my identity around being", scores: { HHP: 3, DD: 1 }, q9Tag: 'FA_Q9_IdentityWound' },
    ],
  },
]

// Q10 is email capture — handled separately in the quiz component
export const EMAIL_QUESTION = {
  id: 10,
  category: 'BIOLOGICAL PROFILE',
  question: 'Your pattern has been identified. Where should we send the full breakdown?',
  subtitle: "Your archetype score is ready. We need your email to generate the complete biological profile.",
}
