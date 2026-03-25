---
name: "Outbound Reply Handling"
description: "Reply detection via Instantly webhooks, automatic sequence exit, positive reply flagging, and lead status updates. Use when modifying how replies are processed."
---

# Outbound Reply Handling

## What This Skill Does
Detects replies from Instantly.ai webhooks and triggers sequence exit conditions. Updates email records, lead status, and campaign stats.

## Flow
1. Instantly fires `email.replied` webhook → `app/api/webhooks/instantly/route.ts`
2. Update `outbound_emails.replied_at` timestamp
3. Call `handleReply(leadEmail)` from sequence engine
4. Exit all active sequences for this lead (status → 'replied')
5. Update lead status to 'replied'
6. Increment campaign `total_replied` counter
