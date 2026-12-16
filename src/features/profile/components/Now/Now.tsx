import { now } from '@/data/profile'
import { SectionHeading } from '@/shared/components/ui/SectionHeading'
import { Paragraph } from '../Paragraph'
import styles from './Now.module.scss'

export function Now() {
  return (
    <section id="now" aria-labelledby="now-heading" className={styles.section}>
      <SectionHeading id="now-heading">now</SectionHeading>
      <div className={styles.copy}>
        {now.body.map((copy, i) => (
          <Paragraph key={i} copy={copy} />
        ))}
        <p className={styles.print}>{now.updated}</p>
      </div>
    </section>
  )
}
