import { NextRequest, NextResponse } from 'next/server'

const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD

/**
 * Verify admin access via x-admin-key header or ?key= query param.
 * Returns null if authorized, or an error response if not.
 */
export function requireAdmin(req: NextRequest): NextResponse | null {
  if (!ADMIN_PASSWORD) return null // no password configured = open access (dev mode)

  const headerKey = req.headers.get('x-admin-key')
  const queryKey = req.nextUrl.searchParams.get('key')
  const cookieKey = req.cookies.get('admin_key')?.value

  if (headerKey === ADMIN_PASSWORD || queryKey === ADMIN_PASSWORD || cookieKey === ADMIN_PASSWORD) {
    return null // authorized
  }

  return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
}

/**
 * Standardized API error response.
 */
export function apiError(message: string, status: number = 500, details?: unknown): NextResponse {
  return NextResponse.json({
    error: message,
    ...(details ? { details } : {}),
    timestamp: new Date().toISOString(),
  }, { status })
}

/**
 * Standardized API success response.
 */
export function apiSuccess(data: unknown, status: number = 200): NextResponse {
  return NextResponse.json(data, { status })
}

/**
 * Wrap an async handler with try-catch and auth check.
 */
export function adminHandler(
  handler: (req: NextRequest, ctx?: unknown) => Promise<NextResponse>,
) {
  return async (req: NextRequest, ctx?: unknown): Promise<NextResponse> => {
    const authError = requireAdmin(req)
    if (authError) return authError

    try {
      return await handler(req, ctx)
    } catch (err) {
      console.error(`[admin] ${req.method} ${req.nextUrl.pathname}:`, err)
      return apiError(
        err instanceof Error ? err.message : 'Internal server error',
        500,
      )
    }
  }
}
