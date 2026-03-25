'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import type { AutomationNode as NodeData, NodePosition, NodeStatus } from '@/lib/automation/types'
import { NODE_COLORS } from '@/lib/automation/types'

interface Props {
  node: NodeData
  position: NodePosition
  status?: NodeStatus
  index: number
  onHover: (node: NodeData | null, rect: DOMRect | null) => void
}

export default function AutomationNode({ node, position, status, index, onHover }: Props) {
  const colors = NODE_COLORS[node.type]
  const isError = status?.health === 'unhealthy'
  const isDegraded = status?.health === 'degraded'

  return (
    <motion.div
      className="absolute cursor-pointer select-none"
      style={{ left: position.x, top: position.y, width: 200 }}
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: index * 0.03, duration: 0.3, ease: 'easeOut' }}
      whileHover={{ scale: 1.05 }}
      onMouseEnter={(e) => onHover(node, (e.currentTarget as HTMLElement).getBoundingClientRect())}
      onMouseLeave={() => onHover(null, null)}
    >
      <div
        className="relative rounded-lg px-4 py-3 border-2 transition-shadow"
        style={{
          backgroundColor: colors.bg,
          borderColor: isError ? '#ef4444' : isDegraded ? '#f59e0b' : colors.border,
        }}
      >
        {/* Error pulse */}
        {isError && (
          <motion.div
            className="absolute inset-0 rounded-lg"
            animate={{
              boxShadow: [
                '0 0 0 0 rgba(239,68,68,0)',
                '0 0 20px 4px rgba(239,68,68,0.4)',
                '0 0 0 0 rgba(239,68,68,0)',
              ],
            }}
            transition={{ duration: 2, repeat: Infinity }}
          />
        )}

        {/* Type badge */}
        <span
          className="text-[9px] font-bold tracking-widest uppercase opacity-70"
          style={{ color: colors.label }}
        >
          {node.type === 'DATA' ? 'DATA STORE' : node.type}
        </span>

        {/* Label */}
        <p className="text-sm font-semibold text-white mt-0.5 leading-tight truncate">
          {node.label}
        </p>

        {/* Health dot */}
        {status && (
          <span
            className="absolute top-2 right-2 w-2 h-2 rounded-full"
            style={{
              backgroundColor:
                status.health === 'healthy' ? '#22c55e' :
                status.health === 'degraded' ? '#f59e0b' :
                status.health === 'unhealthy' ? '#ef4444' : '#6b7280',
            }}
          />
        )}
      </div>
    </motion.div>
  )
}
