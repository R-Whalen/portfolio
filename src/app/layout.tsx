import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import { SpeedInsights } from '@vercel/speed-insights/next'
import { Analytics } from '@vercel/analytics/next'
import '@/styles/globals.scss'
import BuildInfo from '@/components/BuildInfo/BuildInfo'
import { getBuildInfo } from '@/lib/build-info'

// Placeholder typeface; both roles share Inter until the visual direction is set.
const inter = Inter({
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
    <html lang="en-GB" className={inter.variable} style={{ ['--font-display' as string]: 'var(--font-body)' }}>
      <body>
        {children}
        <SpeedInsights />
        <Analytics />
        <BuildInfo {...getBuildInfo()} />
      </body>
    </html>
  )
}
