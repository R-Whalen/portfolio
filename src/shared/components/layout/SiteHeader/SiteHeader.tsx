import { site } from '@/config/site'
import { HomeLink } from '../HomeLink/HomeLink'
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
    <>
      <header className={styles.header} id={HEADER_ID}>
        <div className={styles.inner}>
          <HomeLink className={styles.home} aria-label={`${site.name}, home`}>
            <svg className={styles.mark} width="20" height="30" viewBox="0 0 20 30" aria-hidden="true" focusable="false">
              <rect className={styles.body} x="9" y="0" width="2" height="2" />
              <path className={styles.body} d="M6 6C6 3.5 8 2 10 2C12 2 14 3.5 14 6Z" />
              <rect className={styles.body} x="5" y="6" width="10" height="1" />
              <rect className={styles.glass} x="6" y="7" width="8" height="5" />
              <rect className={styles.body} x="2" y="12" width="16" height="1" />
              <rect className={styles.body} x="2" y="13" width="1" height="1" />
              <rect className={styles.body} x="6" y="13" width="1" height="1" />
              <rect className={styles.body} x="13" y="13" width="1" height="1" />
              <rect className={styles.body} x="17" y="13" width="1" height="1" />
              <rect className={styles.body} x="2" y="14" width="16" height="1" />
              <path className={styles.body} d="M6 15H14L14.93 22H5.07Z" />
              <path className={styles.body} d="M4.93 23H15.07L16 30H4Z" />
            </svg>
          </HomeLink>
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
      <div className={styles.statusTint} aria-hidden="true" />
    </>
  )
}
