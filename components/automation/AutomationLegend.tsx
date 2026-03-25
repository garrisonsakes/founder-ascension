'use client'

import { NODE_COLORS, type NodeType } from '@/lib/automation/types'

const LEGEND_ITEMS: { type: NodeType; display: string }[] = [
  { type: 'WEBHOOK', display: 'Webhook / Trigger' },
  { type: 'PROCESS', display: 'Process' },
  { type: 'DATA', display: 'Data Store' },
  { type: 'ACTION', display: 'Action' },
  { type: 'ERROR', display: 'Error / DLQ' },
  { type: 'MONITOR', display: 'Monitor' },
]

export default function AutomationLegend() {
  return (
    <div className="absolute bottom-6 left-6 flex gap-4 bg-gray-900/80 backdrop-blur-sm rounded-lg px-4 py-2.5 border border-gray-800">
      {LEGEND_ITEMS.map(({ type, display }) => (
        <div key={type} className="flex items-center gap-1.5">
          <span
            className="w-3 h-3 rounded-sm border"
            style={{
              backgroundColor: NODE_COLORS[type].bg,
              borderColor: NODE_COLORS[type].border,
            }}
          />
          <span className="text-[10px] text-gray-400">{display}</span>
        </div>
      ))}
    </div>
  )
}
