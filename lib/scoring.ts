import type { ArchetypeKey } from './archetypes'
import { ARCHETYPE_PRIORITY } from './archetypes'

export type ScoreMap = Record<ArchetypeKey, number>

export function initScores(): ScoreMap {
  return { DD: 0, FO: 0, HHP: 0, TA: 0, RO: 0 }
}

export function addScores(
  current: ScoreMap,
  addition: Partial<Record<ArchetypeKey, number>>
): ScoreMap {
  const next = { ...current }
  for (const [key, val] of Object.entries(addition)) {
    next[key as ArchetypeKey] = (next[key as ArchetypeKey] || 0) + (val || 0)
  }
  return next
}

/**
 * Determine the winning archetype.
 * Tie-break priority: TA > FO > HHP > DD > RO (see ARCHETYPE_PRIORITY in archetypes.ts)
 */
export function determineWinner(scores: ScoreMap): ArchetypeKey {
  let winner: ArchetypeKey = 'DD'
  let max = -1

  for (const key of ARCHETYPE_PRIORITY) {
    if (scores[key] > max) {
      max = scores[key]
      winner = key
    }
  }

  return winner
}

// Session storage schema
export interface QuizSession {
  scores: ScoreMap
  winner: ArchetypeKey
  answers: Record<number, string>         // questionId -> optionId
  q9Tag: string | null
  firstName: string
  email: string
  startedAt: number
}

export const SESSION_KEY = 'fa_quiz_session'

export function saveSession(session: Partial<QuizSession>): void {
  if (typeof window === 'undefined') return
  const existing = loadSession()
  sessionStorage.setItem(SESSION_KEY, JSON.stringify({ ...existing, ...session }))
}

export function loadSession(): QuizSession | null {
  if (typeof window === 'undefined') return null
  try {
    const raw = sessionStorage.getItem(SESSION_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export function clearSession(): void {
  if (typeof window === 'undefined') return
  sessionStorage.removeItem(SESSION_KEY)
}
