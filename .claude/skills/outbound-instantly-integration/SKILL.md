---
name: "Outbound Instantly Integration"
description: "Instantly.ai API client for cold email sending — campaign management, lead upload, analytics sync, account warmup monitoring. Use when modifying Instantly integration or adding API calls."
---

# Outbound Instantly Integration

## What This Skill Does
Connects the outbound system to Instantly.ai for email sending, warmup, rotation, and deliverability management.

## Files
| File | Purpose |
|------|---------|
| `lib/outbound/instantly-client.ts` | API client: campaigns, leads, accounts |
| `app/api/webhooks/instantly/route.ts` | Webhook receiver for events |
| `app/api/cron/instantly-sync/route.ts` | Hourly analytics sync |
| `supabase/migrations/028_instantly_accounts.sql` | Account config table |
| `supabase/migrations/029_instantly_campaigns.sql` | Campaign mapping table |

## API Methods
- `createCampaign(name, options)` — Create Instantly campaign
- `addLeadsToCampaign(campaignId, leads)` — Upload leads
- `pauseCampaign(id)` / `resumeCampaign(id)` — Control campaigns
- `getCampaignSummary(id)` — Pull analytics
- `listAccounts()` / `getAccountWarmup(id)` — Monitor sending accounts

## Env Vars
- `INSTANTLY_API_KEY`, `INSTANTLY_WEBHOOK_SECRET`
