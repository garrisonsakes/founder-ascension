---
name: "Outbound Lead Enrichment"
description: "Apollo.io and Clay API enrichment pipeline — resolves company data, LinkedIn, tech stack, and funding for leads. Use when adding enrichment providers or modifying enrichment logic."
---

# Outbound Lead Enrichment

## What This Skill Does
Enriches new leads with company and contact data from Apollo.io and Clay APIs. Updates lead records with title, company, industry, employee count, LinkedIn URL, and domain.

## Files
| File | Purpose |
|------|---------|
| `lib/outbound/lead-enrichment.ts` | `enrichWithApollo()`, `enrichWithClay()`, `enrichLead()` |
| `app/api/cron/enrichment-processor/route.ts` | Cron — enriches new leads every 30 min |

## Pipeline
1. Query leads with `status='new'` (batch of 20)
2. Try Apollo first (`/v1/people/match` by email)
3. Fall back to Clay if Apollo returns nothing
4. Map enrichment fields to lead columns
5. Update lead status to `'enriched'`

## Env Vars
- `APOLLO_API_KEY` — Apollo.io API key
- `CLAY_API_KEY` — Clay API key
