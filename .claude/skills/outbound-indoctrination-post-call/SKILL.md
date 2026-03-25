---
name: "Outbound Indoctrination Post-Call"
description: "Post-call nurture sequence — 6 emails over 7 days after the diagnostic call. Recap, educate, paint transformation, handle objections, create urgency, and breakup. Use when modifying post-call copy or timing."
---

# Outbound Indoctrination Post-Call

## What This Skill Does
6-step warm email sequence sent via Resend after a diagnostic call completes. Converts call attendees into paying clients for the $2,500-$30K+ optimization programs.

## Sequence Steps

| # | Timing | Subject | Purpose |
|---|--------|---------|---------|
| 1 | +1 hour | Your Biological Audit Summary | Recap findings, link to next step |
| 2 | +24 hours | The Science Behind What We Found | Deepen understanding of results |
| 3 | +48 hours | What Happens in the First 30 Days | Paint the transformation picture |
| 4 | +72 hours | Quick Question About Your Decision | Handle objections directly |
| 5 | +120 hours | Last Chance: Protocol Expires Friday | Urgency — time-limited offer |
| 6 | +168 hours | No Hard Feelings — But Read This | Breakup email — loss aversion |

## Files
| File | Purpose |
|------|---------|
| `lib/outbound/indoctrination.ts` | `POST_CALL_SEQUENCE`, `POST_CALL_TEMPLATES` |
| `lib/outbound/indoctrination-engine.ts` | `startPostCallSequence()`, `processIndoctrinationStep()` |
| `app/api/cron/indoctrination-processor/route.ts` | Cron processor |
