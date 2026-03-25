---
name: "Outbound Suppression Management"
description: "Global suppression list — email and domain blocking for bounces, unsubscribes, complaints, competitors. CSV import/export. Use when modifying suppression logic or adding block rules."
---

# Outbound Suppression Management

## What This Skill Does
Manages the global do-not-contact list. Every email send checks suppression before dispatching. Handles bounces, unsubscribes, complaints, manual blocks, and competitor domains.

## Files
| File | Purpose |
|------|---------|
| `lib/outbound/suppression.ts` | `isSuppressed()`, `addSuppression()`, `removeSuppression()`, `checkBatch()` |
| `lib/outbound/constants.ts` | `COMPETITOR_DOMAINS` array |
| `app/api/admin/suppressions/route.ts` | GET/POST/DELETE CRUD |
| `supabase/migrations/020_outbound_suppressions.sql` | Suppressions table |

## Suppression Reasons
`unsubscribe`, `bounce`, `complaint`, `manual`, `competitor`
