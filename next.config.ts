import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: ['three', '@react-three/fiber', '@react-three/postprocessing'],
  images: {
    formats: ['image/avif', 'image/webp'],
    minimumCacheTTL: 86400,
  },
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          // Clickjacking protection
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          // MIME sniffing protection
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          // Referrer control
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          // HSTS — 1 year, includes subdomains
          { key: 'Strict-Transport-Security', value: 'max-age=31536000; includeSubDomains; preload' },
          // Reduce fingerprinting surface
          { key: 'X-DNS-Prefetch-Control', value: 'on' },
          // Feature policy — lock unnecessary APIs
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(), geolocation=(), payment=(self), usb=()',
          },
          // XSS protection (legacy browsers)
          { key: 'X-XSS-Protection', value: '1; mode=block' },
          // Content Security Policy
          {
            key: 'Content-Security-Policy',
            value: [
              "default-src 'self'",
              "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://js.stripe.com https://connect.facebook.net https://www.facebook.com",
              "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
              "font-src 'self' https://fonts.gstatic.com",
              "img-src 'self' data: blob: https://www.facebook.com https://*.stripe.com",
              "frame-src https://js.stripe.com https://*.gohighlevel.com https://*.leadconnectorhq.com https://player.vimeo.com",
              "connect-src 'self' https://api.stripe.com https://www.facebook.com https://graph.facebook.com https://*.gohighlevel.com https://*.vimeocdn.com",
            ].join('; '),
          },
        ],
      },
      // API routes — no caching
      {
        source: '/api/(.*)',
        headers: [{ key: 'Cache-Control', value: 'no-store, no-cache, must-revalidate' }],
      },
    ]
  },
  // Compress responses
  compress: true,
  // Power header removal (reduces response size)
  poweredByHeader: false,
};

export default nextConfig;
