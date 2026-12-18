import type { Metadata } from 'next'
import { Jost, Kalam } from 'next/font/google'
import { SpeedInsights } from '@vercel/speed-insights/next'
import { Analytics } from '@vercel/analytics/next'
import '@/styles/globals.scss'
import { site } from '@/config/site'
import { ThemeToggle, themeScript } from '@/features/theme'
import { SiteFooter, SiteHeader, SkipLink } from '@/shared/components/layout'
import { VersionMark } from '@/shared/components/VersionMark/VersionMark'
import { BuildInfo } from '@/shared/components/BuildInfo/BuildInfo'
import { getBuildInfo } from '@/shared/lib/build-info'
import { DEFAULT_THEME_COLOR, themeColorScript } from '@/shared/lib/theme-color'

// Jost is the only face; --font-display aliases --font-body in styles/base/_root.scss.
const jost = Jost({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-body',
})

// The postcard's handwriting. Only the turned-over back uses it, so it stays off the critical path of the front.
const kalam = Kalam({
  subsets: ['latin'],
  weight: ['400', '700'],
  display: 'swap',
  preload: false,
  variable: '--font-hand',
})

const title = 'Robert Whalen, software engineer in Liverpool'
const description = 'Software engineer in Liverpool. Fast, well-made things for the web, from the front end down.'

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: title,
    template: '%s | Robert Whalen',
  },
  description,
  alternates: { canonical: './' },
  openGraph: {
    type: 'website',
    siteName: site.name,
    locale: 'en_GB',
    title,
    description,
    url: '/',
  },
  twitter: {
    card: 'summary_large_image',
    title,
    description,
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const buildInfo = getBuildInfo()

  return (
    // suppressHydrationWarning: the inline script sets data-theme on <html> before React hydrates.
    <html lang="en-GB" className={`${jost.variable} ${kalam.variable}`} suppressHydrationWarning>
      <head>
        <meta name="theme-color" content={DEFAULT_THEME_COLOR} />
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <SkipLink />
        <SiteHeader actions={<ThemeToggle />} />
        <main id="main">{children}</main>
        <script dangerouslySetInnerHTML={{ __html: themeColorScript }} />
        <SiteFooter />
        <SpeedInsights />
        <Analytics />
        <VersionMark version={buildInfo.version} />
        <BuildInfo {...buildInfo} />
      </body>
    </html>
  )
}
