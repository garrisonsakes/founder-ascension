import { NextRequest } from 'next/server'
import { getDomainHealth } from '@/lib/outbound/domain-health'
import { adminHandler, apiSuccess } from '@/lib/admin-auth'

export const dynamic = 'force-dynamic'

export const GET = adminHandler(async (_req: NextRequest) => {
  const health = await getDomainHealth()
  return apiSuccess({ domains: health })
})
