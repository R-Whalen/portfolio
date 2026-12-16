import { timeline } from '@/data/timeline'
import { SectionHeading } from '@/shared/components/ui/SectionHeading'
import { Placeholder } from '@/shared/components/ui/Placeholder'
import styles from './Timeline.module.scss'

export function Timeline() {
  return (
    <section id="timeline" aria-labelledby="timeline-heading" className={styles.section}>
      <SectionHeading id="timeline-heading">a brief timeline</SectionHeading>
      <dl className={styles.list}>
        {timeline.map((entry, i) => (
          <div key={i} className={styles.row}>
            <dt className={styles.when}>
              {typeof entry.when === 'string' ? (
                entry.when
              ) : (
                <Placeholder>{entry.when.owner}</Placeholder>
              )}
            </dt>
            <dd className={styles.what}>{entry.what}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}
