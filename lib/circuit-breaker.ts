import { supabaseAdmin } from '@/lib/supabase'

type CBState = 'CLOSED' | 'OPEN' | 'HALF_OPEN'

interface CircuitBreakerConfig {
  service: string
  failureThreshold: number   // failures before opening
  resetTimeoutMs: number     // ms before trying half-open
  halfOpenMax: number        // test requests in half-open
}

interface CBRow {
  service: string
  state: CBState
  failure_count: number
  last_failure_at: string | null
  opened_at: string | null
}

const DEFAULT_CONFIG: Omit<CircuitBreakerConfig, 'service'> = {
  failureThreshold: 5,
  resetTimeoutMs: 60_000,
  halfOpenMax: 1,
}

export class CircuitBreaker {
  private config: CircuitBreakerConfig

  constructor(service: string, overrides?: Partial<Omit<CircuitBreakerConfig, 'service'>>) {
    this.config = { service, ...DEFAULT_CONFIG, ...overrides }
  }

  /** Check if the circuit allows a request through. */
  async canExecute(): Promise<boolean> {
    const row = await this.getState()
    if (!row || row.state === 'CLOSED') return true

    if (row.state === 'OPEN') {
      const openedAt = row.opened_at ? new Date(row.opened_at).getTime() : 0
      if (Date.now() - openedAt > this.config.resetTimeoutMs) {
        await this.transition('HALF_OPEN')
        return true
      }
      return false
    }

    // HALF_OPEN — allow limited requests
    return true
  }

  /** Record a successful execution. */
  async recordSuccess(): Promise<void> {
    await supabaseAdmin.from('circuit_breaker_state').upsert({
      service: this.config.service,
      state: 'CLOSED' as CBState,
      failure_count: 0,
      last_failure_at: null,
      opened_at: null,
    }, { onConflict: 'service' })
  }

  /** Record a failed execution. Opens circuit if threshold exceeded. */
  async recordFailure(): Promise<void> {
    const row = await this.getState()
    const newCount = (row?.failure_count ?? 0) + 1
    const now = new Date().toISOString()

    if (newCount >= this.config.failureThreshold) {
      await supabaseAdmin.from('circuit_breaker_state').upsert({
        service: this.config.service,
        state: 'OPEN' as CBState,
        failure_count: newCount,
        last_failure_at: now,
        opened_at: now,
      }, { onConflict: 'service' })
    } else {
      await supabaseAdmin.from('circuit_breaker_state').upsert({
        service: this.config.service,
        state: row?.state ?? 'CLOSED',
        failure_count: newCount,
        last_failure_at: now,
        opened_at: row?.opened_at ?? null,
      }, { onConflict: 'service' })
    }
  }

  /** Get current state. */
  async getState(): Promise<CBRow | null> {
    const { data } = await supabaseAdmin
      .from('circuit_breaker_state')
      .select('*')
      .eq('service', this.config.service)
      .maybeSingle()
    return data as CBRow | null
  }

  private async transition(state: CBState): Promise<void> {
    await supabaseAdmin.from('circuit_breaker_state')
      .update({ state })
      .eq('service', this.config.service)
  }
}

// Pre-configured breakers for known services
export const closeBreaker = new CircuitBreaker('close.com', { failureThreshold: 5, resetTimeoutMs: 120_000 })
export const stripeBreaker = new CircuitBreaker('stripe', { failureThreshold: 10, resetTimeoutMs: 60_000 })
