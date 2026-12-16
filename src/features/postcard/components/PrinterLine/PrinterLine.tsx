'use client'

import { useLitTime } from '../../hooks/useLitTime'
import styles from './PrinterLine.module.scss'

export function PrinterLine() {
  const ms = useLitTime()
  const ready = ms !== null

  return (
    <p className={styles.printer}>
      Perch Rock, New Brighton
      <br />
      <span
        className={styles.lit}
        data-ready={ready}
        aria-hidden={!ready}
        title="Largest Contentful Paint on this visit, as measured by your browser"
      >
        Lit in <span className="tabular">{ready ? (ms / 1000).toFixed(2) : '0.00'}</span> s
      </span>
    </p>
  )
}
