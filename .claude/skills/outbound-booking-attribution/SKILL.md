---
name: "Outbound Booking Attribution"
description: "Track which campaign, sequence step, email variant, and template drove each booked call. Use when modifying attribution logic or adding new booking sources."
---

# Outbound Booking Attribution

## What This Skill Does
Creates attribution records linking booked calls back to the specific campaign, step, and A/B variant that generated them.

## Files
| File | Purpose |
|------|---------|
| `lib/outbound/sequence-engine.ts` | `handleBooking()` function |
| `supabase/migrations/030_outbound_booking_attribution.sql` | Attribution table |

## Attribution Data
- `lead_id` — Who booked
- `campaign_id` — Which campaign
- `sequence_id` — Which sequence enrollment
- `email_id` — Which specific email triggered the booking
- `template_id` — Which template
- `ab_variant` — A or B variant
- `step_number` — Which step in the sequence
- `ghl_appointment_id` — GHL calendar reference
