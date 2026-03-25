export type NodeType = 'WEBHOOK' | 'PROCESS' | 'DATA' | 'ACTION' | 'ERROR' | 'MONITOR'

export interface AutomationNode {
  id: string
  label: string
  type: NodeType
  description?: string
  group?: string
}

export interface AutomationEdge {
  id: string
  source: string
  target: string
  label?: string
  style?: 'solid' | 'dashed' | 'error'
}

export interface NodePosition {
  x: number
  y: number
}

export interface LayoutResult {
  positions: Record<string, NodePosition>
  width: number
  height: number
}

export interface NodeStatus {
  nodeId: string
  health: 'healthy' | 'degraded' | 'unhealthy' | 'unknown'
  eventsPerHour: number
  errorRate: number
  lastEventAt: string | null
}

export interface MapConfig {
  nodeWidth: number
  nodeHeight: number
  horizontalGap: number
  verticalGap: number
  padding: number
}

export const DEFAULT_MAP_CONFIG: MapConfig = {
  nodeWidth: 200,
  nodeHeight: 72,
  horizontalGap: 100,
  verticalGap: 40,
  padding: 60,
}

export const NODE_COLORS: Record<NodeType, { bg: string; border: string; label: string }> = {
  WEBHOOK: { bg: '#0d4a3a', border: '#14b8a6', label: '#5eead4' },
  PROCESS: { bg: '#1a2e3d', border: '#22d3ee', label: '#a5f3fc' },
  DATA:    { bg: '#1a1a3d', border: '#818cf8', label: '#c7d2fe' },
  ACTION:  { bg: '#2d1a0d', border: '#f59e0b', label: '#fde68a' },
  ERROR:   { bg: '#3d1a1a', border: '#ef4444', label: '#fca5a5' },
  MONITOR: { bg: '#1a3d1a', border: '#22c55e', label: '#86efac' },
}
