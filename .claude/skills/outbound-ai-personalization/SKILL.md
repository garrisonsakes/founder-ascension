---
name: "Outbound AI Personalization"
description: "Claude-powered email personalization — dynamic first lines, subject line variants, pain point identification based on lead data. Uses Haiku for speed and cost efficiency."
---

# Outbound AI Personalization

## What This Skill Does
Uses Claude Haiku to generate personalized email elements: dynamic opening lines, A/B subject line variants, and pain point identification based on lead enrichment data.

## Files
| File | Purpose |
|------|---------|
| `lib/outbound/ai-personalization.ts` | `generateFirstLine()`, `generateSubjectVariants()`, `identifyPainPoints()` |
| `app/api/admin/ai/personalize/route.ts` | POST endpoint for on-demand generation |

## Functions
- **`generateFirstLine(lead)`** — 1-sentence opening referencing company/role (max 15 words)
- **`generateSubjectVariants(subject, lead)`** — 2 alternatives (5-8 words, no spam triggers)
- **`identifyPainPoints(lead)`** — 3 health/performance pain points (3-6 words each)

## Model
`claude-haiku-4-5-20251001` — fast, cheap, good enough for short generations

## Env Var
`ANTHROPIC_API_KEY`
