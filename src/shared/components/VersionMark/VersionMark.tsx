import styles from './VersionMark.module.scss'

type VersionMarkProps = {
  version: string
}

// aria-hidden: incidental text, repeated on every page. The version is also in the console build info.
export function VersionMark({ version }: VersionMarkProps) {
  return (
    <p className={styles.mark} aria-hidden="true">
      v{version}
    </p>
  )
}
