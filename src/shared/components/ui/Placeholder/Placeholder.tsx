import styles from './Placeholder.module.scss'

type PlaceholderProps = {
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
