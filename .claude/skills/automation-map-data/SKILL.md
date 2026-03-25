---
name: "Automation Map Data"
description: "Define and maintain the automation graph data model — node/edge types, the static graph definition, layered layout algorithm, and status API client. Use when adding/removing nodes or edges from the automation pipeline map."
---

# Automation Map Data

## What This Skill Does

Manages the data layer for the visual automation map: TypeScript types, the graph definition (all nodes and edges), the layout algorithm, and the API client that fetches node status.

## Files

| File | Purpose |
|------|---------|
| `lib/automation/types.ts` | `NodeType`, `AutomationNode`, `AutomationEdge`, `NodePosition`, `LayoutResult`, `MapConfig`, `NodeStatus`, `NODE_COLORS` |
| `lib/automation/graph-data.ts` | `nodes[]` and `edges[]` — the full graph definition |
| `lib/automation/layout.ts` | `layoutGraph()` — layered column layout algorithm |
| `lib/automation/api.ts` | `fetchNodeStatuses()`, `fetchHealthCheck()` |

## Adding a New Node

1. Add entry to `nodes[]` in `graph-data.ts` with `id`, `label`, `type`, `group`
2. Add edges in `edges[]` connecting it to source/target nodes
3. Layout auto-calculates — groups determine column position
4. Node types: `WEBHOOK`, `PROCESS`, `DATA`, `ACTION`, `ERROR`, `MONITOR`
5. Groups determine column: triggers(0), filters(1), routers(2), handlers(3), data(4), actions(5)

## Layout Algorithm

Layered layout with no external dependency:
- Nodes assigned to columns by `group`
- Within each column, sorted vertically
- `error` and `monitor` groups render below the main flow
- Returns `{ positions, width, height }`
