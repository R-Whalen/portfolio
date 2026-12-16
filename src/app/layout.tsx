import type { Metadata } from 'next'
import { Jost } from 'next/font/google'
import { SpeedInsights } from '@vercel/speed-insights/next'
import { Analytics } from '@vercel/analytics/next'
import '@/styles/globals.scss'
import { ThemeToggle, themeScript } from '@/features/theme'
import { SiteFooter, SiteHeader, SkipLink } from '@/shared/components/layout'
import { BuildInfo } from '@/shared/components/BuildInfo/BuildInfo'
import { getBuildInfo } from '@/shared/lib/build-info'

// Jost is the only face; --font-display aliases --font-body in styles/base/_root.scss.
const jost = Jost({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-body',
})

export const metadata: Metadata = {
  // TODO: add metadataBase once the production domain is decided.
  title: {
    default: 'Robert Whalen',
    template: '%s | Robert Whalen',
  },
  description: 'Portfolio of Robert Whalen.',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    // suppressHydrationWarning: the inline script sets data-theme on <html> before React hydrates.
    <html lang="en-GB" className={jost.variable} suppressHydrationWarning>
      <head>
        <meta name="theme-color" content="#090b19" />
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <SkipLink />
        <SiteHeader actions={<ThemeToggle />} />
        <main id="main">{children}</main>
        <SiteFooter />
        <SpeedInsights />
        <Analytics />
        <BuildInfo {...getBuildInfo()} />
      </body>
    </html>
  )
}
