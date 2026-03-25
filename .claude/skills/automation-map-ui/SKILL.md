---
name: "Automation Map UI"
description: "Build and maintain the interactive visual automation map — dark-themed node-graph with SVG edges, animated flow dots, pan/zoom, Framer Motion transitions. Use when creating or modifying the automation pipeline visualization at /platform/automation."
---

# Automation Map UI

## What This Skill Does

Creates and maintains the interactive visual automation map component system. This is a dark-themed (`#0a0e14`) node-graph UI showing the full webhook automation pipeline with colored nodes, animated SVG edges, and real-time health status.

## Components

All components live in `components/automation/`:

| Component | Purpose |
|-----------|---------|
| `AutomationMap.tsx` | Main orchestrator — layout, pan/zoom, state |
| `AutomationNode.tsx` | Individual node with type-colored styling |
| `AutomationEdge.tsx` | SVG bezier path with animated flow dots |
| `AutomationTooltip.tsx` | Hover detail panel (health, throughput, errors) |
| `AutomationLegend.tsx` | Color legend for 6 node types |
| `AutomationControls.tsx` | Zoom in/out, reset view |

## Node Type Colors

| Type | Background | Border |
|------|-----------|--------|
| WEBHOOK | `#0d4a3a` | `#14b8a6` |
| PROCESS | `#1a2e3d` | `#22d3ee` |
| DATA STORE | `#1a1a3d` | `#818cf8` |
| ACTION | `#2d1a0d` | `#f59e0b` |
| ERROR | `#3d1a1a` | `#ef4444` |
| MONITOR | `#1a3d1a` | `#22c55e` |

## Implementation Pattern

- Use Framer Motion for all animations (mount, hover, error pulse)
- SVG for edges with `offsetPath` for flow dot animation
- DOM nodes styled with Tailwind (not Canvas/Three.js)
- Pan via pointer events, zoom via wheel
- Status polling every 30s from `/api/automation/status`
- Types imported from `lib/automation/types.ts`
- Graph data from `lib/automation/graph-data.ts`
- Layout calculated by `lib/automation/layout.ts`

## Verification

1. Navigate to `/platform/automation`
2. Dark background renders at `#0a0e14`
3. All nodes visible with correct type colors
4. Edges animate with flow dots
5. Hover shows tooltip with node details
6. Pan (drag) and zoom (scroll wheel) work
7. Legend displays all 6 node types
