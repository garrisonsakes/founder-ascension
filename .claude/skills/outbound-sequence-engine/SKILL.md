---
name: "Outbound Sequence Engine"
description: "Core cold email sequence orchestration — enrollment, step processing, exit conditions (reply/bounce/unsub/booking), send timing. Use when modifying sequence logic, adding exit conditions, or changing timing."
---

# Outbound Sequence Engine

## What This Skill Does
The heart of the outbound system. Manages lead enrollment in campaigns, processes sequence steps on schedule, handles all exit conditions, and calculates business-hours-aware send times.

## Files
| File | Purpose |
|------|---------|
| `lib/outbound/sequence-engine.ts` | All sequence functions |
| `app/api/cron/sequence-processor/route.ts` | Cron — processes due steps every 15 min |

## Key Functions
- `enrollLead(leadId, campaignId)` — Check suppression, create sequence, calculate first send
- `processNextStep(sequenceId)` — Load template, render, send via Instantly, advance step
- `handleReply(email)` — Exit all active sequences for this lead
- `handleBounce(email)` — Add to suppression, exit sequences
- `handleUnsubscribe(email)` — Global suppression, exit all sequences
- `handleBooking(leadId)` — Create attribution record, exit sequences
- `calculateNextSendTime(delayDays, sendWindow)` — Business hours (9-5), skip weekends
