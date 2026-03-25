---
name: "Outbound Admin Dashboard"
description: "Full admin UI at /admin — dark theme layout, sidebar navigation, KPI cards, data tables, 11 pages for leads, campaigns, templates, analytics, automation, and settings. Use when modifying the admin interface."
---

# Outbound Admin Dashboard

## What This Skill Does
Complete admin dashboard for managing the outbound email system. Dark theme matching the automation map.

## Shared Components (`components/admin/`)
- `AdminShell.tsx` — Layout with collapsible sidebar
- `AdminSidebar.tsx` — 7-item nav with teal active indicator
- `KPICard.tsx` — Glass card with value + trend
- `DataTable.tsx` — Sortable, paginated table
- `StatusBadge.tsx` — Color-mapped status badges

## Pages (`app/admin/`)
| Route | Page |
|-------|------|
| `/admin` | Dashboard — 8 KPI cards, charts, pipeline |
| `/admin/leads` | Lead list with search, filters, pagination |
| `/admin/leads/[id]` | Lead detail — profile, scores, sequences |
| `/admin/campaigns` | Campaign grid with stats |
| `/admin/campaigns/new` | Campaign builder wizard |
| `/admin/campaigns/[id]` | Campaign detail with per-step performance |
| `/admin/templates` | Template library by framework |
| `/admin/templates/editor` | Split-pane template editor |
| `/admin/analytics` | Charts, funnels, metrics |
| `/admin/automation` | Existing automation map |
| `/admin/settings` | Instantly config, accounts, suppressions |

## Design System
Background `#0a0e14`, cards `rgba(17,24,39,0.8)`, accent `#14b8a6` (teal), metrics `#22d3ee` (cyan)
