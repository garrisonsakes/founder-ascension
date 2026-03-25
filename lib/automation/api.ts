import type { NodeStatus } from './types'

/**
 * Fetch live status for all automation nodes from the status API.
 * Returns an empty array if the API is unavailable.
 */
export async function fetchNodeStatuses(): Promise<NodeStatus[]> {
  try {
    const res = await fetch('/api/automation/status')
    if (!res.ok) return []
    return (await res.json()) as NodeStatus[]
  } catch {
    return []
  }
}

/**
 * Fetch pipeline health summary.
 */
export async function fetchHealthCheck(): Promise<{
  status: 'healthy' | 'degraded' | 'unhealthy'
  checks: Record<string, { ok: boolean; detail?: string }>
} | null> {
  try {
    const res = await fetch('/api/automation/health')
    if (!res.ok) return null
    return await res.json()
  } catch {
    return null
  }
}
