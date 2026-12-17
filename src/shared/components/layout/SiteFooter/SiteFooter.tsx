import { site } from '@/config/site'
import styles from './SiteFooter.module.scss'

export function SiteFooter() {
  const year = new Date().getFullYear()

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
          <li>
            <a href={site.cv.href}>
              {site.cv.label}
              <span className="visually-hidden">
                {' '}
                (PDF, {site.cv.sizeKb} kB)
              </span>
            </a>
          </li>
        </ul>
        <div className={styles.print}>
          <p>
            This service terminates here.{' '}
            <a className={styles.top} href="#top">
              Return to the start
              <span aria-hidden="true"> ↑</span>
            </a>
          </p>
          <p>
            © {year} {site.name}
          </p>
        </div>
      </div>
    </footer>
  )
}
