import styles from './Placeholder.module.scss'

type PlaceholderProps = {
  /** What the owner needs to supply, e.g. "hobby outside work". Rendered as `{{OWNER: …}}`. */
  children: React.ReactNode
  className?: string
}

export function Placeholder({ children, className }: PlaceholderProps) {
  return (
    <span className={className ? `${styles.placeholder} ${className}` : styles.placeholder}>
      {'{{OWNER: '}
      {children}
      {'}}'}
    </span>
  )
}
