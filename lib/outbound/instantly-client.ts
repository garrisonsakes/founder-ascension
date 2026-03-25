const BASE_URL = 'https://api.instantly.ai/api/v1'

function getApiKey(): string {
  const key = process.env.INSTANTLY_API_KEY
  if (!key) throw new Error('INSTANTLY_API_KEY not set')
  return key
}

async function instantlyFetch(path: string, options: RequestInit = {}): Promise<unknown> {
  const res = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  })

  if (!res.ok) {
    const text = await res.text()
    throw new Error(`Instantly API error ${res.status}: ${text}`)
  }

  return res.json()
}

// ── Campaigns ───────────────────────────────────────────────────────────────

export async function createCampaign(name: string, options?: {
  accountIds?: string[]
  schedule?: { timezone: string; days: number[]; startHour: string; endHour: string }
}) {
  return instantlyFetch('/campaign/add', {
    method: 'POST',
    body: JSON.stringify({
      api_key: getApiKey(),
      campaign_name: name,
      ...options,
    }),
  })
}

export async function getCampaignSummary(campaignId: string) {
  return instantlyFetch(`/analytics/campaign/summary?api_key=${getApiKey()}&campaign_id=${campaignId}`)
}

export async function pauseCampaign(campaignId: string) {
  return instantlyFetch('/campaign/update/status', {
    method: 'POST',
    body: JSON.stringify({ api_key: getApiKey(), campaign_id: campaignId, status: false }),
  })
}

export async function resumeCampaign(campaignId: string) {
  return instantlyFetch('/campaign/update/status', {
    method: 'POST',
    body: JSON.stringify({ api_key: getApiKey(), campaign_id: campaignId, status: true }),
  })
}

// ── Leads ───────────────────────────────────────────────────────────────────

export async function addLeadsToCampaign(campaignId: string, leads: Array<{
  email: string
  first_name?: string
  last_name?: string
  company_name?: string
  variables?: Record<string, string>
}>) {
  return instantlyFetch('/lead/add', {
    method: 'POST',
    body: JSON.stringify({
      api_key: getApiKey(),
      campaign_id: campaignId,
      skip_if_in_workspace: true,
      leads,
    }),
  })
}

// ── Accounts ────────────────────────────────────────────────────────────────

export async function listAccounts() {
  return instantlyFetch(`/account/list?api_key=${getApiKey()}`)
}

export async function getAccountWarmup(accountId: string) {
  return instantlyFetch(`/account/warmup/status?api_key=${getApiKey()}&account_id=${accountId}`)
}
