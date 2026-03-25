---
name: "Circuit Breaker"
description: "Circuit breaker pattern for external service calls — CLOSED/OPEN/HALF_OPEN states persisted in Supabase. Use when adding circuit breaker protection to a new external service or adjusting thresholds."
---

# Circuit Breaker

## What This Skill Does

Implements the circuit breaker pattern to prevent cascading failures when external services (Close.com, Stripe) are down. States persist in Supabase so they survive serverless cold starts.

## Files

| File | Purpose |
|------|---------|
| `lib/circuit-breaker.ts` | `CircuitBreaker` class + pre-configured instances |
| `supabase/migrations/016_circuit_breaker.sql` | `circuit_breaker_state` table |

## States

| State | Behavior |
|-------|----------|
| CLOSED | Normal — all requests pass through |
| OPEN | Failing — reject fast, don't call the service |
| HALF_OPEN | Testing — allow limited requests to probe recovery |

## Usage

```ts
import { closeBreaker } from '@/lib/circuit-breaker'

if (!(await closeBreaker.canExecute())) {
  return NextResponse.json({ error: 'Service unavailable' }, { status: 503 })
}
try {
  await callCloseApi()
  await closeBreaker.recordSuccess()
} catch (err) {
  await closeBreaker.recordFailure()
}
```

## Pre-configured Instances

- `closeBreaker` — 5 failures, 2min reset timeout
- `stripeBreaker` — 10 failures, 1min reset timeout
