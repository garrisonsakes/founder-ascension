---
name: "Outbound Lead Scoring"
description: "ICP/engagement/intent lead scoring engine — scores 0-100 on three dimensions and produces a composite score. Use when modifying scoring weights, adding new signals, or adjusting thresholds."
---

# Outbound Lead Scoring

## What This Skill Does
Scores leads on three dimensions: ICP match (role, revenue, industry), engagement (opens, clicks, replies), and intent (funding, hiring, tech stack). Produces a 0-100 composite score.

## Files
| File | Purpose |
|------|---------|
| `lib/outbound/lead-scorer.ts` | `scoreLead()`, `scoreAndUpdate()` |
| `lib/outbound/constants.ts` | `ICP_WEIGHTS` — scoring weights per dimension |
| `app/api/admin/leads/score/route.ts` | POST batch re-score endpoint |
| `app/api/cron/lead-scorer/route.ts` | Cron — re-scores leads every 6 hours |

## Scoring Formula
- **ICP Score** (50% weight): revenue_tier × 0.4 + role_match × 0.4 + industry × 0.2
- **Engagement Score** (30% weight): opens × 10 + clicks × 25 + replies × 50
- **Intent Score** (20% weight): recent_funding +30, employees>10 +20, tech_stack +15, linkedin +10
- **Composite**: weighted average, capped at 100
