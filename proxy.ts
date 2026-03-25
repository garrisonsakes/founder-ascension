import { NextRequest, NextResponse } from 'next/server'

// Routes that require a verified purchase token
const PROTECTED_ROUTES = ['/oto', '/downsell', '/thank-you', '/booking-confirmed']

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl

  // ── Admin auth gate ──────────────────────────────────────────────────────
  if (pathname.startsWith('/admin')) {
    const adminPassword = process.env.ADMIN_PASSWORD
    if (!adminPassword) return NextResponse.next() // no password = open (dev)

    const cookieKey = request.cookies.get('admin_key')?.value
    const queryKey = request.nextUrl.searchParams.get('key')

    if (cookieKey === adminPassword || queryKey === adminPassword) {
      if (queryKey === adminPassword && cookieKey !== adminPassword) {
        const cleanUrl = new URL(pathname, request.url)
        const response = NextResponse.redirect(cleanUrl)
        response.cookies.set('admin_key', adminPassword, {
          httpOnly: true,
          secure: process.env.NODE_ENV === 'production',
          sameSite: 'strict',
          maxAge: 86400 * 7,
        })
        return response
      }
      return NextResponse.next()
    }

    return new NextResponse(
      `<!DOCTYPE html><html><head><title>Admin Access</title><style>*{margin:0;padding:0;box-sizing:border-box}body{background:#050509;color:#f1f5f9;font-family:Inter,system-ui,sans-serif;display:flex;align-items:center;justify-content:center;min-height:100vh}.c{background:#0c111d;border:1px solid rgba(148,163,184,0.06);border-radius:16px;padding:40px;width:360px;text-align:center}h1{font-size:20px;font-weight:700;margin-bottom:8px}p{font-size:13px;color:#64748b;margin-bottom:24px}input{width:100%;padding:12px 16px;background:rgba(8,12,22,0.6);border:1px solid rgba(56,72,106,0.15);border-radius:12px;color:#f1f5f9;font-size:14px;outline:none;margin-bottom:16px}input:focus{border-color:rgba(20,184,166,0.4);box-shadow:0 0 0 3px rgba(20,184,166,0.06)}button{width:100%;padding:12px;background:#14b8a6;color:#020617;border:none;border-radius:12px;font-size:13px;font-weight:600;cursor:pointer}button:hover{filter:brightness(1.1)}</style></head><body><div class="c"><h1>Admin Access</h1><p>Enter your admin key to continue</p><form method="GET"><input type="password" name="key" placeholder="Admin key" autofocus /><button type="submit">Authenticate</button></form></div></body></html>`,
      { status: 200, headers: { 'Content-Type': 'text/html' } },
    )
  }

  // ── Purchase token protection ────────────────────────────────────────────
  const isProtected = PROTECTED_ROUTES.some(route => pathname.startsWith(route))
  if (!isProtected) return NextResponse.next()

  const token = request.cookies.get('fa_purchase_token')

  if (!token) {
    const url = request.nextUrl.clone()
    url.pathname = '/quiz'
    url.searchParams.set('ref', 'access_required')
    return NextResponse.redirect(url)
  }

  return NextResponse.next()
}

export const config = {
  matcher: [
    '/admin/:path*',
    '/oto/:path*',
    '/downsell/:path*',
    '/thank-you/:path*',
    '/booking-confirmed/:path*',
  ],
}
