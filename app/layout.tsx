import type { Metadata } from 'next'
import Script from 'next/script'
import './globals.css'
import SiteScript from '../components/SiteScript'
import LiveChatWrapper from '../components/LiveChatWrapper'
import LocaleProvider from '../components/LocaleProvider'
import NavClient from '../components/NavClient'
import FooterClient from '../components/FooterClient'
import { Analytics } from '@vercel/analytics/next'

export const metadata: Metadata = {
  title: { default: 'Your Site Name', template: '%s — Your Site Name' },
  description: 'Update this metadata in app/layout.tsx. Add your site description here (160 chars max).',
  metadataBase: new URL('https://yourdomain.com'),
  alternates: { canonical: '/' },
  openGraph: {
    type: 'website',
    siteName: 'Your Site Name',
    images: [{ url: '/og/home.png', width: 1200, height: 630 }],
  },
  twitter: { card: 'summary_large_image' },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        {/* Add Google Analytics here: replace G-XXXXXXX with your tracking ID */}
        {process.env.NEXT_PUBLIC_GA_ID && (
          <>
            <Script src={`https://www.googletagmanager.com/gtag/js?id=${process.env.NEXT_PUBLIC_GA_ID}`} strategy="afterInteractive" />
            <Script id="google-analytics" strategy="afterInteractive">
              {`
                window.dataLayer = window.dataLayer || [];
                function gtag(){dataLayer.push(arguments);}
                gtag('js', new Date());
                gtag('config', '${process.env.NEXT_PUBLIC_GA_ID}');
              `}
            </Script>
          </>
        )}
      </head>
      <body>
        {/* Hidden SVG filters */}
        <svg
          style={{ position: 'absolute', width: 0, height: 0, overflow: 'hidden' }}
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="glintGrad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="rgba(255,251,240,0)" />
              <stop offset=".42" stopColor="rgba(255,251,240,0)" />
              <stop offset=".5" stopColor="rgba(255,251,240,1)" />
              <stop offset=".58" stopColor="rgba(255,251,240,0)" />
              <stop offset="1" stopColor="rgba(255,251,240,0)" />
            </linearGradient>
            <filter id="rugged-filter" x="0%" y="0%" width="100%" height="100%" colorInterpolationFilters="sRGB">
              <feTurbulence
                id="rugged-turb"
                type="fractalNoise"
                baseFrequency="0.65 0.35"
                numOctaves="3"
                seed="7"
                result="noise"
              />
              <feColorMatrix
                id="rugged-color"
                type="matrix"
                values="0.18 0 0 0 0.72  0 0.14 0 0 0.68  0 0 0.12 0 0.60  0 0 0 1 0"
                in="noise"
                result="linen"
              />
              <feBlend in="SourceGraphic" in2="linen" mode="multiply" result="textured"/>
              <feComposite in="textured" in2="SourceGraphic" operator="in"/>
            </filter>
          </defs>
        </svg>

        <LocaleProvider>
          <NavClient />
          <main>{children}</main>
          <FooterClient />
          <LiveChatWrapper />
        </LocaleProvider>

        <SiteScript />
        <Analytics />
      </body>
    </html>
  )
}
