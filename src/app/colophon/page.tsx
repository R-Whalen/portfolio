import type { Metadata } from 'next'
import { Colophon } from '@/features/colophon'

const title = 'How this site is built'
const description = 'The stack, the poster, the type and the promises behind robert-whalen.dev.'

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: '/colophon' },
  openGraph: { title, description, url: '/colophon' },
  twitter: { card: 'summary_large_image', title, description },
}

export default function ColophonPage() {
  return <Colophon />
}
