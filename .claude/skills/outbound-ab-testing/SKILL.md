---
name: "Outbound A/B Testing"
description: "A/B test creation per campaign step, variant distribution, winner selection by reply/open/booking rate. Use when setting up tests or modifying the statistical significance calculation."
---

# Outbound A/B Testing

## What This Skill Does
Enables A/B testing on email subject lines and body copy per campaign step. Distributes variants by split ratio, tracks per-variant metrics, and determines winners.

## Files
| File | Purpose |
|------|---------|
| `supabase/migrations/026_outbound_ab_tests.sql` | A/B test table with per-variant counters |

## How It Works
1. Campaign step defines `ab_variant_ids` (two template IDs)
2. Sequence engine picks variant A or B based on `split_ratio`
3. Instantly webhook updates per-variant counters (opens, replies, bookings)
4. Winner determined by selected `metric` (reply_rate, open_rate, booking_rate)
5. Statistical significance via chi-square test for proportions
