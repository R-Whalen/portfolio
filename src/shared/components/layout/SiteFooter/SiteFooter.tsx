import { site } from '@/config/site'
import styles from './SiteFooter.module.scss'

export function SiteFooter() {
  return (
    <footer className={styles.footer}>
      <div className={styles.inner}>
        <p className={styles.mark}>
          <span className={styles.slashes} aria-hidden="true">
            {'//'}
          </span>{' '}
          robert whalen
        </p>
        <ul className={styles.links}>
          <li>
            <a href={site.github}>GitHub</a>
          </li>
          <li>
            <a href={site.linkedin}>LinkedIn</a>
          </li>
          <li>
            <a href={`mailto:${site.email}`}>Email</a>
          </li>
        </ul>
        <p className={styles.print}>Built in Liverpool with Next.js.</p>
      </div>
    </footer>
  )
}
