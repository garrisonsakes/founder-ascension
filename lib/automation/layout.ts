import type { AutomationNode, AutomationEdge, LayoutResult, MapConfig, NodePosition } from './types'
import { DEFAULT_MAP_CONFIG } from './types'

/**
 * Layered graph layout — assigns (x, y) to each node based on its group/layer.
 * No external dependency needed; nodes are positioned in columns by group.
 */

const LAYER_ORDER: Record<string, number> = {
  triggers: 0,
  filters: 1,
  routers: 2,
  handlers: 3,
  data: 4,
  actions: 5,
  error: 3,   // same column as handlers, but offset below
  monitor: 5, // same column as actions, but offset below
}

const BELOW_MAIN = 1 // groups that render below the main flow
const BELOW_GROUPS = new Set(['error', 'monitor'])

export function layoutGraph(
  nodes: AutomationNode[],
  _edges: AutomationEdge[],
  config: MapConfig = DEFAULT_MAP_CONFIG,
): LayoutResult {
  const { nodeWidth, nodeHeight, horizontalGap, verticalGap, padding } = config

  // Group nodes by layer
  const layers = new Map<number, { main: AutomationNode[]; below: AutomationNode[] }>()

  for (const node of nodes) {
    const col = LAYER_ORDER[node.group ?? 'routers'] ?? 2
    if (!layers.has(col)) layers.set(col, { main: [], below: [] })
    const bucket = layers.get(col)!
    if (BELOW_GROUPS.has(node.group ?? '')) {
      bucket.below.push(node)
    } else {
      bucket.main.push(node)
    }
  }

  const positions: Record<string, NodePosition> = {}
  let maxX = 0
  let maxY = 0

  // Find the tallest main column to offset below-groups
  let tallestMain = 0
  for (const [, bucket] of layers) {
    tallestMain = Math.max(tallestMain, bucket.main.length)
  }
  const belowStartY = padding + tallestMain * (nodeHeight + verticalGap) + verticalGap * 2

  for (const [col, bucket] of layers) {
    const x = padding + col * (nodeWidth + horizontalGap)

    // Main nodes
    for (let i = 0; i < bucket.main.length; i++) {
      const y = padding + i * (nodeHeight + verticalGap)
      positions[bucket.main[i].id] = { x, y }
      maxX = Math.max(maxX, x + nodeWidth)
      maxY = Math.max(maxY, y + nodeHeight)
    }

    // Below nodes (error, monitor)
    for (let i = 0; i < bucket.below.length; i++) {
      const y = belowStartY + i * (nodeHeight + verticalGap)
      positions[bucket.below[i].id] = { x, y }
      maxX = Math.max(maxX, x + nodeWidth)
      maxY = Math.max(maxY, y + nodeHeight)
    }
  }

  return {
    positions,
    width: maxX + padding,
    height: maxY + padding,
  }
}
