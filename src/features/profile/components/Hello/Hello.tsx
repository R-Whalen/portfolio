import { hello } from '@/data/profile'
import { SectionHeading } from '@/shared/components/ui/SectionHeading'
import { Paragraph } from '../Paragraph'
import styles from './Hello.module.scss'

export function Hello() {
  return (
    <section id="about" aria-labelledby="about-heading" className={styles.section}>
      <SectionHeading id="about-heading">hello</SectionHeading>
      <div className={styles.copy}>
        <p className={styles.lead}>{hello.lead}</p>
        {hello.body.map((copy, i) => (
          <Paragraph key={i} copy={copy} />
        ))}
      </div>
    </section>
  )
}
