import { beliefs } from '@/data/beliefs'
import { SectionHeading } from '@/shared/components/ui/SectionHeading'
import { Paragraph } from '../Paragraph'
import styles from './Beliefs.module.scss'

export function Beliefs() {
  return (
    <section id="beliefs" aria-labelledby="beliefs-heading" className={styles.section}>
      <SectionHeading id="beliefs-heading">what I believe</SectionHeading>
      <div className={styles.list}>
        {beliefs.map((belief, i) => (
          <article key={i} className={styles.belief}>
            {belief.title && <h3 className={styles.title}>{belief.title}</h3>}
            <Paragraph copy={belief.body} className={styles.body} />
          </article>
        ))}
      </div>
    </section>
  )
}
