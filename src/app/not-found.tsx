import type { Metadata } from 'next'
import Link from 'next/link'
import styles from './not-found.module.scss'

export const metadata: Metadata = {
  title: 'Page not found',
  robots: { index: false },
  alternates: { canonical: null },
}

export default function NotFound() {
  return (
    <section className={styles.page} aria-labelledby="not-found-heading">
      <h1 id="not-found-heading" className={styles.heading}>
        Page not found
      </h1>
      <p className={styles.line}>The tide has taken this page. The postcard is still on the front.</p>
      <p>
        <Link href="/" className={styles.link}>
          Back to the postcard
        </Link>
      </p>
    </section>
  )
}
