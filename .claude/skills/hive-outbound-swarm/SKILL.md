---
name: "Hive Outbound Swarm"
description: "Self-learning hive swarm that continuously audits, optimizes, and evolves the outbound email system. Runs multi-agent analysis across code quality, design compliance, copy effectiveness, pipeline integrity, and performance. Use when you want to improve the outbound system or run a deep audit."
---

# Hive Outbound Swarm

## What This Skill Does

Deploys a multi-agent hive that analyzes every dimension of the outbound system and produces concrete, implementable improvements. Each agent specializes in one domain and reports findings. The queen agent synthesizes and prioritizes.

## Agent Roles

### Queen: Synthesis & Prioritization
- Receives reports from all worker agents
- Ranks findings by impact (revenue impact > user experience > code quality > documentation)
- Produces a prioritized action list
- Stores top learnings in memory for future sessions

### Worker 1: Code Quality Auditor
- Scans `lib/outbound/` for type errors, missing error handling, unsafe casts
- Checks all API routes have proper try-catch and input validation
- Verifies Zod schemas cover all input paths
- Flags dead code, unused imports, inconsistent patterns

### Worker 2: Design Compliance Inspector
- Reads `.claude/skills/admin-dashboard-design/SKILL.md`
- Compares every `app/admin/` page against the spec
- Checks: elevation layers, typography scale, spacing, opacity rules, border weights
- Flags every violation with file:line and the specific anti-pattern broken

### Worker 3: Copy & Conversion Optimizer
- Reviews `lib/outbound/indoctrination.ts` — all pre-call and post-call email copy
- Reviews `lib/outbound/template-renderer.ts` — variable coverage
- Identifies weak CTAs, missing urgency, unclear value propositions
- Suggests A/B test hypotheses for highest-leverage copy changes

### Worker 4: Pipeline Integrity Checker
- Traces the full data flow: lead import → enrichment → scoring → enrollment → sending → reply → booking
- Verifies every step writes to the correct tables
- Checks all exit conditions are handled (reply, bounce, unsub, booking)
- Verifies suppression is checked before every send
- Checks circuit breaker coverage on all external API calls

### Worker 5: Performance Profiler
- Identifies N+1 queries in API routes (sequential DB calls in loops)
- Checks for missing database indexes on commonly queried columns
- Flags large payload responses that should be paginated
- Identifies cron jobs that could timeout under load

### Worker 6: Skill Gap Analyzer
- Reviews all 40+ SKILL.md files for completeness
- Identifies areas of the system not covered by skills
- Checks skill descriptions match actual implementation
- Flags skills that reference non-existent files

## How to Run

This skill is triggered manually or via the scheduled task `outbound-hive-learner`.

For immediate deep audit:
1. Spawn 6 agents (one per worker role) with full context from this skill
2. Each agent reads its domain files and produces a report
3. A 7th agent (queen) synthesizes all reports into a prioritized action list
4. Top findings are stored in memory

## Key Directories
```
lib/outbound/          — 18 core modules
lib/automation/        — 4 data layer modules
lib/admin-auth.ts      — Auth wrapper
lib/slack.ts           — Notifications
app/admin/             — 11 dashboard pages
app/api/admin/         — 17 CRUD routes
app/api/webhooks/      — 4 webhook receivers
app/api/cron/          — 9 cron jobs
components/admin/      — 5 shared components
components/automation/ — 6 visual map components
supabase/migrations/   — 19 SQL migrations
.claude/skills/        — 40+ skills
```

## Learning Storage

Findings stored in:
- Memory file: `project_outbound_system.md` (known issues section)
- Ruflo memory: `unignorable:outbound-learnings` namespace
- SKILL.md updates: workers can suggest edits to existing skills
