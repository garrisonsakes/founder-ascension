'use client'

import { motion, AnimatePresence } from 'framer-motion'
import type { AutomationNode, NodeStatus } from '@/lib/automation/types'
import { NODE_COLORS } from '@/lib/automation/types'

interface Props {
  node: AutomationNode | null
  status?: NodeStatus
  rect: DOMRect | null
  containerRect: DOMRect | null
}

export default function AutomationTooltip({ node, status, rect, containerRect }: Props) {
  if (!node || !rect || !containerRect) return null

  const x = rect.left - containerRect.left + rect.width + 12
  const y = rect.top - containerRect.top
  const colors = NODE_COLORS[node.type]

  return (
    <AnimatePresence>
      <motion.div
        className="absolute z-50 w-64 rounded-lg border p-4"
        style={{
          left: x,
          top: y,
          backgroundColor: '#111827',
          borderColor: colors.border,
        }}
        initial={{ opacity: 0, x: -8 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: -8 }}
        transition={{ duration: 0.15 }}
      >
        <span className="text-[9px] font-bold tracking-widest uppercase" style={{ color: colors.label }}>
          {node.type === 'DATA' ? 'DATA STORE' : node.type}
        </span>
        <h3 className="text-sm font-bold text-white mt-0.5">{node.label}</h3>

        {node.description && (
          <p className="text-xs text-gray-400 mt-1.5">{node.description}</p>
        )}

        {status && (
          <div className="mt-3 space-y-1.5 text-xs">
            <div className="flex justify-between">
              <span className="text-gray-500">Health</span>
              <span
                className="font-medium"
                style={{
                  color:
                    status.health === 'healthy' ? '#22c55e' :
                    status.health === 'degraded' ? '#f59e0b' :
                    status.health === 'unhealthy' ? '#ef4444' : '#6b7280',
                }}
              >
                {status.health}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Events/hr</span>
              <span className="text-white">{status.eventsPerHour}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Error rate</span>
              <span className="text-white">{(status.errorRate * 100).toFixed(1)}%</span>
            </div>
            {status.lastEventAt && (
              <div className="flex justify-between">
                <span className="text-gray-500">Last event</span>
                <span className="text-white">
                  {new Date(status.lastEventAt).toLocaleTimeString()}
                </span>
              </div>
            )}
          </div>
        )}
      </motion.div>
    </AnimatePresence>
  )
}
