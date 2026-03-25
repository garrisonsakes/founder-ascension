'use client'

import { motion } from 'framer-motion'
import type { AutomationEdge as EdgeData, NodePosition } from '@/lib/automation/types'

interface Props {
  edge: EdgeData
  sourcePos: NodePosition
  targetPos: NodePosition
  nodeWidth: number
  nodeHeight: number
  index: number
}

export default function AutomationEdge({ edge, sourcePos, targetPos, nodeWidth, nodeHeight, index }: Props) {
  // Connect from right-center of source to left-center of target
  const sx = sourcePos.x + nodeWidth
  const sy = sourcePos.y + nodeHeight / 2
  const tx = targetPos.x
  const ty = targetPos.y + nodeHeight / 2

  // Bezier control points for smooth curves
  const midX = (sx + tx) / 2
  const path = `M ${sx} ${sy} C ${midX} ${sy}, ${midX} ${ty}, ${tx} ${ty}`

  const isError = edge.style === 'error'
  const isDashed = edge.style === 'dashed'
  const strokeColor = isError ? '#ef4444' : isDashed ? '#374151' : '#14b8a6'
  const strokeOpacity = isDashed ? 0.4 : isError ? 0.7 : 0.5

  return (
    <g>
      {/* Base path */}
      <motion.path
        d={path}
        fill="none"
        stroke={strokeColor}
        strokeWidth={isDashed ? 1 : 1.5}
        strokeOpacity={strokeOpacity}
        strokeDasharray={isDashed || isError ? '6 4' : undefined}
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ delay: index * 0.02, duration: 0.6, ease: 'easeInOut' }}
      />

      {/* Animated flow dot — only for solid edges */}
      {!isDashed && (
        <motion.circle
          r={3}
          fill={isError ? '#ef4444' : '#14b8a6'}
          opacity={0.8}
          initial={{ offsetDistance: '0%' }}
          animate={{ offsetDistance: '100%' }}
          transition={{
            duration: 2 + Math.random(),
            repeat: Infinity,
            ease: 'linear',
            delay: index * 0.1,
          }}
          style={{ offsetPath: `path("${path}")` } as React.CSSProperties}
        />
      )}

      {/* Arrow head at target */}
      <polygon
        points={`${tx},${ty} ${tx - 6},${ty - 3} ${tx - 6},${ty + 3}`}
        fill={strokeColor}
        opacity={strokeOpacity}
      />
    </g>
  )
}
