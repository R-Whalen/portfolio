import styles from './SectionHeading.module.scss'

type SectionHeadingProps = {
  id: string
  children: React.ReactNode
}

export function SectionHeading({ id, children }: SectionHeadingProps) {
  return (
    <h2 id={id} className={styles.heading}>
      <span className={styles.slashes} aria-hidden="true">
        {'//'}
      </span>{' '}
      {children}
    </h2>
  )
}
