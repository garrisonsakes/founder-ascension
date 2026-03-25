import type { MetadataRoute } from 'next'

export default function robots(): MetadataRoute.Robots {
  const base = process.env.NEXT_PUBLIC_SITE_URL || 'https://founderascension.com'

  return {
    rules: [
      {
        userAgent: '*',
        allow: ['/', '/quiz'],
        disallow: [
          '/api/',
          '/gate/',
          '/checkout',
          '/oto/',
          '/downsell',
          '/thank-you',
          '/booking-confirmed',
          '/processing',
        ],
      },
    ],
    sitemap: `${base}/sitemap.xml`,
  }
}
