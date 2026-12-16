'use client'

import { useId, useSyncExternalStore } from 'react'
import styles from './Postmark.module.scss'

const subscribe = () => () => {}
const formatDate = () => new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })

export function Postmark() {
  const id = useId()
  const date = useSyncExternalStore(subscribe, formatDate, () => '')
  const [day = '', month = '', year = ''] = date.split(' ')

  return (
    <svg className={styles.postmark} viewBox="0 0 150 100" aria-hidden="true" focusable="false">
      <g className={styles.waves} fill="none">
        <path d="M2 36q8-6 16 0t16 0t16 0" />
        <path d="M2 48q8-6 16 0t16 0t16 0" />
        <path d="M2 60q8-6 16 0t16 0t16 0" />
        <path d="M2 72q8-6 16 0t16 0t16 0" />
      </g>
      <g transform="translate(96 50)">
        <circle className={styles.ring} r="46" fill="none" />
        <circle className={styles.ring} r="28" fill="none" />
        <path id={id} d="M-34 0a34 34 0 1 1 68 0" fill="none" />
        <text className={styles.arc}>
          <textPath href={`#${id}`} startOffset="50%" textAnchor="middle">
            LIVERPOOL
          </textPath>
        </text>
        <text className={styles.date} textAnchor="middle" y="-2">
          {day} {month.toUpperCase()}
        </text>
        <text className={styles.year} textAnchor="middle" y="14">
          {year}
        </text>
      </g>
    </svg>
  )
}
