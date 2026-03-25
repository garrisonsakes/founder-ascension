import type { Metadata, Viewport } from 'next'
import { Inter, DM_Sans, DM_Mono } from 'next/font/google'
import Script from 'next/script'
import ClientProviders from '@/components/ui/ClientProviders'
import './globals.css'

const inter = Inter({
  variable: '--font-inter',
  subsets: ['latin'],
  weight: ['400', '600', '700', '800'],
  display: 'swap',
})

const dmSans = DM_Sans({
  variable: '--font-dm-sans',
  subsets: ['latin'],
  weight: ['400', '500'],
  display: 'swap',
})

const dmMono = DM_Mono({
  variable: '--font-dm-mono',
  subsets: ['latin'],
  weight: ['400'],
  display: 'swap',
})

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#070707',
}

export const metadata: Metadata = {
  title: 'Founder Biological Audit · $17 · Founder Ascension',
  description:
    'The 60-second biological audit that identifies the specific pattern of dysfunction capping your output. Built for 7-figure+ founders.',
  openGraph: {
    title: 'Founder Biological Audit · $17',
    description: "Your biology is your business's most important operating system.",
    type: 'website',
    images: [
      {
        url: `${process.env.NEXT_PUBLIC_SITE_URL || ''}/og-image.jpg`,
        width: 1200,
        height: 630,
        alt: 'Founder Ascension. Biological Performance Audit',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Founder Biological Audit · $17',
    description: "Your biology is your business's most important operating system.",
    images: [`${process.env.NEXT_PUBLIC_SITE_URL || ''}/og-image.jpg`],
  },
  robots: { index: true, follow: true },
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'https://founderascension.com'),
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${dmSans.variable} ${dmMono.variable}`}>
      <head>
        <link rel="preconnect" href="https://js.stripe.com" />
        <link rel="preconnect" href="https://api.stripe.com" />
        <link rel="dns-prefetch" href="https://connect.facebook.net" />
      </head>
      <body>
        {/* Skip to content — CSS-only for Server Component compatibility */}
        <a href="#main-content" className="skip-to-content">Skip to content</a>
        <ClientProviders>
          {children}
        </ClientProviders>
        {/* Meta Pixel. afterInteractive prevents render blocking. Only loads when pixel ID is configured. */}
        {process.env.NEXT_PUBLIC_META_PIXEL_ID && (
          <Script
            id="meta-pixel"
            strategy="afterInteractive"
            dangerouslySetInnerHTML={{
              __html: `
                !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?
                n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;
                n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;
                t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,
                document,'script','https://connect.facebook.net/en_US/fbevents.js');
                fbq('init', '${process.env.NEXT_PUBLIC_META_PIXEL_ID}');
                fbq('track', 'PageView');
              `,
            }}
          />
        )}
        {process.env.NEXT_PUBLIC_META_PIXEL_ID && (
          <noscript>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              height="1"
              width="1"
              style={{ display: 'none' }}
              src={`https://www.facebook.com/tr?id=${process.env.NEXT_PUBLIC_META_PIXEL_ID}&ev=PageView&noscript=1`}
              alt=""
            />
          </noscript>
        )}
      </body>
    </html>
  )
}
