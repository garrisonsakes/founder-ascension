---
name: "Outbound Lead Import"
description: "Import leads from CSV uploads, Apollo.io API, Clay API, Close.com sync, and GHL webhooks. Handles deduplication, suppression checking, and batch insert. Use when adding new lead sources or modifying import logic."
---

# Outbound Lead Import

## What This Skill Does
Unified lead import pipeline that accepts leads from multiple sources, deduplicates by email, checks against the global suppression list, and inserts into `outbound_leads`.

## Files
| File | Purpose |
|------|---------|
| `app/api/admin/import/route.ts` | POST endpoint — accepts JSON array, validates, dedups, inserts |
| `lib/outbound/dedup.ts` | `checkDuplicate()`, `dedupBatch()`, `mergeEnrichment()` |
| `lib/outbound/suppression.ts` | `isSuppressed()`, `checkBatch()` |
| `lib/outbound/schemas.ts` | `LeadCSVRowSchema`, `ImportTriggerSchema` |
| `supabase/migrations/025_outbound_imports.sql` | Import job tracking table |

## Import Flow
1. Receive data (CSV rows as JSON, or API trigger)
2. Validate each row against `LeadCSVRowSchema`
3. Batch dedup via `dedupBatch()` — returns existing lead IDs
4. Batch suppression check via `checkBatch()` — returns suppressed emails
5. Insert new leads, skip duplicates and suppressed
6. Create import record with counts (imported, duplicate, suppressed, error)
