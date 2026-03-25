/**
 * Whop API Integration
 * Creates memberships/passes for purchased products
 *
 * Setup:
 * 1. Create products in Whop Dashboard
 * 2. Copy product IDs to env vars below
 * 3. Get API key from Whop Dashboard → Settings → API
 */

const WHOP_API_BASE = 'https://api.whop.com/api/v2'

interface WhopMembershipPayload {
  email: string
  productId: string
  metadata?: Record<string, string>
}

interface WhopMembershipResult {
  success: boolean
  membershipId?: string
  accessKey?: string
  error?: string
}

export async function createWhopMembership(
  payload: WhopMembershipPayload
): Promise<WhopMembershipResult> {
  const apiKey = process.env.WHOP_API_KEY
  if (!apiKey) {
    console.warn('[whop] WHOP_API_KEY not set — skipping membership creation')
    return { success: false, error: 'WHOP_API_KEY not configured' }
  }

  try {
    const res = await fetch(`${WHOP_API_BASE}/memberships`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        product_id: payload.productId,
        email: payload.email,
        metadata: payload.metadata || {},
      }),
    })

    if (!res.ok) {
      const err = await res.text()
      console.error('[whop] Membership creation failed:', res.status, err)
      return { success: false, error: `HTTP ${res.status}: ${err}` }
    }

    const data = await res.json()
    return {
      success: true,
      membershipId: data.id,
      accessKey: data.access_pass?.key,
    }
  } catch (err: any) {
    console.error('[whop] Membership creation error:', err)
    return { success: false, error: err.message }
  }
}

/**
 * Map purchased products to Whop product IDs
 * Set these in your .env.local after creating products in Whop Dashboard
 */
export const WHOP_PRODUCTS = {
  AUDIT:    process.env.WHOP_PRODUCT_AUDIT    || '',
  BUMP:     process.env.WHOP_PRODUCT_BUMP     || '',
  OTO1:     process.env.WHOP_PRODUCT_OTO1     || '',
  OTO2:     process.env.WHOP_PRODUCT_OTO2     || '',
  OTO3:     process.env.WHOP_PRODUCT_OTO3     || '',
  DOWNSELL: process.env.WHOP_PRODUCT_DOWNSELL || '',
} as const
