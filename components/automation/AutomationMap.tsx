'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { nodes, edges } from '@/lib/automation/graph-data'
import { layoutGraph } from '@/lib/automation/layout'
import { DEFAULT_MAP_CONFIG } from '@/lib/automation/types'
import type { AutomationNode as NodeData, NodeStatus } from '@/lib/automation/types'
import { fetchNodeStatuses } from '@/lib/automation/api'
import AutomationNode from './AutomationNode'
import AutomationEdge from './AutomationEdge'
import AutomationTooltip from './AutomationTooltip'
import AutomationLegend from './AutomationLegend'
import AutomationControls from './AutomationControls'

export default function AutomationMap() {
  const containerRef = useRef<HTMLDivElement>(null)
  const [scale, setScale] = useState(0.85)
  const [translate, setTranslate] = useState({ x: 0, y: 0 })
  const [dragging, setDragging] = useState(false)
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 })
  const [hoveredNode, setHoveredNode] = useState<NodeData | null>(null)
  const [hoveredRect, setHoveredRect] = useState<DOMRect | null>(null)
  const [statuses, setStatuses] = useState<NodeStatus[]>([])

  const layout = useMemo(() => layoutGraph(nodes, edges, DEFAULT_MAP_CONFIG), [])

  // Fetch node statuses periodically
  useEffect(() => {
    let cancelled = false
    const poll = async () => {
      const data = await fetchNodeStatuses()
      if (!cancelled) setStatuses(data)
    }
    poll()
    const interval = setInterval(poll, 30_000)
    return () => { cancelled = true; clearInterval(interval) }
  }, [])

  const statusMap = useMemo(() => {
    const m = new Map<string, NodeStatus>()
    for (const s of statuses) m.set(s.nodeId, s)
    return m
  }, [statuses])

  // Pan handlers
  const onPointerDown = useCallback((e: React.PointerEvent) => {
    if (e.button !== 0) return
    setDragging(true)
    setDragStart({ x: e.clientX - translate.x, y: e.clientY - translate.y })
    ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
  }, [translate])

  const onPointerMove = useCallback((e: React.PointerEvent) => {
    if (!dragging) return
    setTranslate({ x: e.clientX - dragStart.x, y: e.clientY - dragStart.y })
  }, [dragging, dragStart])

  const onPointerUp = useCallback(() => setDragging(false), [])

  // Zoom handler
  const onWheel = useCallback((e: React.WheelEvent) => {
    e.preventDefault()
    setScale(s => Math.min(2, Math.max(0.3, s - e.deltaY * 0.001)))
  }, [])

  const handleHover = useCallback((node: NodeData | null, rect: DOMRect | null) => {
    setHoveredNode(node)
    setHoveredRect(rect)
  }, [])

  const containerRect = containerRef.current?.getBoundingClientRect() ?? null

  return (
    <div
      ref={containerRef}
      className="relative w-full h-screen overflow-hidden select-none"
      style={{ backgroundColor: '#0a0e14' }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onWheel={onWheel}
    >
      {/* Title */}
      <div className="absolute top-6 left-6 z-10">
        <h1 className="text-lg font-bold text-white">Automation Map</h1>
        <p className="text-xs text-gray-500 mt-0.5">
          {nodes.length} nodes &middot; {edges.length} connections
        </p>
      </div>

      {/* Transform layer */}
      <div
        style={{
          transform: `translate(${translate.x}px, ${translate.y}px) scale(${scale})`,
          transformOrigin: '0 0',
          width: layout.width,
          height: layout.height,
        }}
      >
        {/* SVG edges */}
        <svg
          className="absolute inset-0 pointer-events-none"
          width={layout.width}
          height={layout.height}
        >
          {edges.map((edge, i) => {
            const sp = layout.positions[edge.source]
            const tp = layout.positions[edge.target]
            if (!sp || !tp) return null
            return (
              <AutomationEdge
                key={edge.id}
                edge={edge}
                sourcePos={sp}
                targetPos={tp}
                nodeWidth={DEFAULT_MAP_CONFIG.nodeWidth}
                nodeHeight={DEFAULT_MAP_CONFIG.nodeHeight}
                index={i}
              />
            )
          })}
        </svg>

        {/* DOM nodes */}
        {nodes.map((node, i) => {
          const pos = layout.positions[node.id]
          if (!pos) return null
          return (
            <AutomationNode
              key={node.id}
              node={node}
              position={pos}
              status={statusMap.get(node.id)}
              index={i}
              onHover={handleHover}
            />
          )
        })}
      </div>

      {/* Tooltip */}
      <AutomationTooltip
        node={hoveredNode}
        status={hoveredNode ? statusMap.get(hoveredNode.id) : undefined}
        rect={hoveredRect}
        containerRect={containerRect}
      />

      {/* Controls */}
      <AutomationControls
        scale={scale}
        onZoomIn={() => setScale(s => Math.min(2, s + 0.1))}
        onZoomOut={() => setScale(s => Math.max(0.3, s - 0.1))}
        onReset={() => { setScale(0.85); setTranslate({ x: 0, y: 0 }) }}
      />

      {/* Legend */}
      <AutomationLegend />
    </div>
  )
}
