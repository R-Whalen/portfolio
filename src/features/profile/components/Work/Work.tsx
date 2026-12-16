import Link from 'next/link'
import { work } from '@/data/work'
import { SectionHeading } from '@/shared/components/ui/SectionHeading'
import styles from './Work.module.scss'

export function Work() {
  return (
    <section id="work" aria-labelledby="work-heading" className={styles.section}>
      <SectionHeading id="work-heading">work</SectionHeading>
      <div className={styles.stories}>
        {work.map((story) => (
          <article key={story.id} className={styles.story}>
            <h3 className={styles.title}>{story.title}</h3>
            <p className={styles.print}>{story.meta}</p>
            {story.body.map((text, i) => (
              <p key={i} className={styles.body}>
                {text}
              </p>
            ))}
            {story.link && (
              <p className={styles.body}>
                <Link href={story.link.href} className={styles.link}>
                  {story.link.label}
                </Link>
              </p>
            )}
          </article>
        ))}
      </div>
    </section>
  )
}
