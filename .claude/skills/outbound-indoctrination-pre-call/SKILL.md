---
name: "Outbound Indoctrination Pre-Call"
description: "Pre-call nurture sequence — 5 emails from booking to diagnostic call. Builds anticipation, provides social proof, amplifies pain, preps for call, and sends a 2-hour reminder. Use when modifying pre-call email copy or timing."
---

# Outbound Indoctrination Pre-Call

## What This Skill Does
5-step warm email sequence sent via Resend after a diagnostic call is booked. Maximizes show rate and investment in the call.

## Sequence Steps

| # | Timing | Subject | Purpose |
|---|--------|---------|---------|
| 1 | Immediately | Your Biological Audit Call is Confirmed | Confirm booking, set expectations |
| 2 | +12 hours | What 8-Figure Founders Discovered | Social proof case study |
| 3 | +36 hours | The Hidden Cost of Running on Empty | Pain amplification |
| 4 | +60 hours | 3 Things to Prepare Before Your Call | Practical prep, increases investment |
| 5 | 2hrs before call | Your Call is in 2 Hours | Show rate maximizer |

## Files
| File | Purpose |
|------|---------|
| `lib/outbound/indoctrination.ts` | `PRE_CALL_SEQUENCE`, `PRE_CALL_TEMPLATES` |
| `lib/outbound/indoctrination-engine.ts` | `startPreCallSequence()`, `processIndoctrinationStep()` |
| `app/api/cron/indoctrination-processor/route.ts` | Cron processor |
| `supabase/migrations/032_indoctrination_sequences.sql` | Tracking tables |
