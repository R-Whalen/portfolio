import { site } from '@/config/site'
import { contact } from '@/data/profile'
import { SectionHeading } from '@/shared/components/ui/SectionHeading'
import styles from './Contact.module.scss'

export function Contact() {
  return (
    <section id="contact" aria-labelledby="contact-heading" className={styles.section}>
      <SectionHeading id="contact-heading">say hello</SectionHeading>
      <div className={styles.copy}>
        <p className={styles.lead}>{contact.line}</p>
        <p className={styles.email}>
          <a href={`mailto:${site.email}`}>{site.email}</a>
        </p>
        <ul className={styles.links}>
          <li>
            <a href={site.github}>GitHub</a>
          </li>
          <li>
            <a href={site.linkedin}>LinkedIn</a>
          </li>
          <li>
            <a href={site.cv.href}>
              CV <span className={styles.print}>(PDF, {site.cv.sizeKb} kB)</span>
            </a>
          </li>
        </ul>
      </div>
    </section>
  )
}
