import { SectionHeading } from '@/shared/components/ui/SectionHeading'
import { colophon } from '../../content'
import styles from './Colophon.module.scss'

export function Colophon() {
  return (
    <>
      <header className={styles.intro}>
        <h1 className={styles.title}>{colophon.title}</h1>
        <p className={styles.lead}>{colophon.intro}</p>
      </header>
      {colophon.sections.map((section) => (
        <section key={section.id} aria-labelledby={`${section.id}-heading`} className={styles.section}>
          <SectionHeading id={`${section.id}-heading`}>{section.heading}</SectionHeading>
          <div className={styles.copy}>
            {section.body.map((text, i) => (
              <p key={i}>{text}</p>
            ))}
          </div>
        </section>
      ))}
    </>
  )
}
