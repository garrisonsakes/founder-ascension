---
name: "Outbound Template System"
description: "Email template CRUD, variable rendering, framework library (PAS/BAB/case study/direct ask/breakup), preview and test send. Use when creating templates or modifying the variable system."
---

# Outbound Template System

## What This Skill Does
Manages email templates with variable interpolation, framework categorization, preview rendering, and test sends.

## Files
| File | Purpose |
|------|---------|
| `lib/outbound/template-renderer.ts` | `renderTemplate()`, `extractVariables()`, `previewTemplate()` |
| `app/api/admin/templates/route.ts` | CRUD list/create |
| `app/api/admin/templates/[id]/route.ts` | Get/update/delete |
| `app/api/admin/templates/preview/route.ts` | Render with sample data |
| `app/admin/templates/editor/page.tsx` | Split-pane editor UI |

## Available Variables
`{{firstName}}`, `{{lastName}}`, `{{company}}`, `{{title}}`, `{{industry}}`, `{{revenue_tier}}`, `{{domain}}`, `{{calendar_link}}`, `{{dynamic_first_line}}`, `{{pain_point}}`, `{{archetype_match}}`

## Frameworks
PAS (Pain-Agitate-Solve), BAB (Before-After-Bridge), case_study, direct_ask, breakup
