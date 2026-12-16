import Link from 'next/link'
import { site } from '@/config/site'
import { NavLight } from '../NavLight/NavLight'
import { NavLinks } from '../NavLinks/NavLinks'
import { SiteMenu } from '../SiteMenu/SiteMenu'
import styles from './SiteHeader.module.scss'

const HEADER_ID = 'site-header'

type SiteHeaderProps = {
  actions?: React.ReactNode
}

export function SiteHeader({ actions }: SiteHeaderProps) {
  return (
    <header className={styles.header} id={HEADER_ID}>
      <div className={styles.inner}>
        <Link className={styles.home} href="/" aria-label={`${site.name}, home`}>
          <svg className={styles.mark} width="16" height="24" viewBox="0 0 16 24" aria-hidden="true" focusable="false">
            <rect className={styles.body} x="7" y="0" width="2" height="2" />
            <path className={styles.body} d="M5 5C5 3 6.5 2 8 2C9.5 2 11 3 11 5Z" />
            <rect className={styles.body} x="4" y="5" width="8" height="1" />
            <rect className={styles.glass} x="5" y="6" width="6" height="4" />
            <rect className={styles.body} x="2" y="10" width="12" height="1" />
            <rect className={styles.body} x="2" y="11" width="1" height="1" />
            <rect className={styles.body} x="5" y="11" width="1" height="1" />
            <rect className={styles.body} x="10" y="11" width="1" height="1" />
            <rect className={styles.body} x="13" y="11" width="1" height="1" />
            <rect className={styles.body} x="2" y="12" width="12" height="1" />
            <path className={styles.body} d="M5 13H11L11.68 18H4.32Z" />
            <path className={styles.body} d="M4.18 19H11.82L12.5 24H3.5Z" />
          </svg>
        </Link>
        <div className={styles.end}>
          <nav className={styles.links} aria-label="Main">
            <NavLinks />
          </nav>
          <SiteMenu>
            <NavLinks />
          </SiteMenu>
          {actions}
        </div>
      </div>
      <NavLight headerId={HEADER_ID} />
    </header>
  )
}
