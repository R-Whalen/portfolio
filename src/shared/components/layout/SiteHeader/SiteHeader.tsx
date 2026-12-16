import Link from 'next/link'
import { nav, site } from '@/config/site'
import { NavLight } from '../NavLight/NavLight'
import styles from './SiteHeader.module.scss'

const HEADER_ID = 'site-header'

type SiteHeaderProps = {
  /** Controls at the end of the bar (the root layout passes the theme toggle). */
  actions?: React.ReactNode
}

function isExternal(href: string) {
  return href.startsWith('mailto:') || href.endsWith('.pdf')
}

export function SiteHeader({ actions }: SiteHeaderProps) {
  return (
    <header className={styles.header} id={HEADER_ID}>
      <div className={styles.inner}>
        <Link className={styles.home} href="/">
          <svg className={styles.mark} width="14" height="20" viewBox="0 0 14 20" aria-hidden="true" focusable="false">
            <path className={styles.cap} d="M7 0.5C4.6 0.5 3 2.4 2.6 4.6H11.4C11 2.4 9.4 0.5 7 0.5Z" />
            <rect className={styles.glass} x="3.5" y="5.6" width="7" height="8" />
            <rect className={styles.bar} x="1" y="14.6" width="12" height="1.6" />
            <rect className={styles.bar} x="3" y="17" width="8" height="2.5" />
          </svg>
          <span>{site.shortName}</span>
        </Link>
        <div className={styles.end}>
          <nav className={styles.links} aria-label="Main">
            {nav.map((item) => {
              const isCv = item.href === site.cv.href
              return isExternal(item.href) ? (
                <a
                  key={item.label}
                  href={item.href}
                  aria-label={isCv ? `${item.label} (PDF, ${site.cv.sizeKb} kB)` : undefined}
                  {...(isCv ? { target: '_blank', rel: 'noopener' } : {})}
                >
                  {item.label}
                </a>
              ) : (
                <Link key={item.label} href={item.href === '#about' ? '/#about' : item.href}>
                  {item.label}
                </Link>
              )
            })}
          </nav>
          {actions}
        </div>
      </div>
      <NavLight headerId={HEADER_ID} />
    </header>
  )
}
