'use client'

import { useId, useState } from 'react'
import { useTelemetry, type Rating, type Reading, type VitalName } from '../../hooks/useTelemetry'
import styles from './Telemetry.module.scss'

type Unit = { short: string; long: string }

const SECONDS: Unit = { short: 's', long: 'seconds' }
const MILLISECONDS: Unit = { short: 'ms', long: 'milliseconds' }
const NO_UNIT: Unit = { short: '', long: '' }

const RATING_LABEL: Record<Rating, string> = {
  good: 'Good',
  'needs-improvement': 'Needs work',
  poor: 'Poor',
}

const VITALS: { name: VitalName; label: string; unit: Unit; format: (value: number) => string; waiting: string }[] = [
  { name: 'lcp', label: 'Lit in', unit: SECONDS, format: (v) => (v / 1000).toFixed(2), waiting: 'Measuring' },
  { name: 'fcp', label: 'First paint', unit: SECONDS, format: (v) => (v / 1000).toFixed(2), waiting: 'Measuring' },
  { name: 'ttfb', label: 'Server reply', unit: MILLISECONDS, format: (v) => Math.round(v).toString(), waiting: 'Measuring' },
  { name: 'cls', label: 'Layout shift', unit: NO_UNIT, format: (v) => v.toFixed(3), waiting: 'Measuring' },
  { name: 'inp', label: 'Tap to response', unit: MILLISECONDS, format: (v) => Math.round(v).toString(), waiting: 'Waiting for your first tap or click' },
]

function formatBytes(bytes: number) {
  return bytes >= 1024 * 1024 ? `${(bytes / (1024 * 1024)).toFixed(2)} MB` : `${(bytes / 1024).toFixed(1)} kB`
}

function Marker({ rating }: { rating: Rating }) {
  return (
    <span className={styles.rating} data-rating={rating}>
      <span className={styles.shape} aria-hidden="true" />
      {RATING_LABEL[rating]}
    </span>
  )
}

function Vital({ spec, reading }: { spec: (typeof VITALS)[number]; reading?: Reading }) {
  return (
    <div className={styles.cell}>
      <dt className={styles.label}>{spec.label}</dt>
      <dd className={styles.value}>
        {reading ? (
          <>
            <span>
              <span className="tabular">{spec.format(reading.value)}</span>
              {spec.unit.short && (
                <>
                  <span aria-hidden="true"> {spec.unit.short}</span>
                  <span className="visually-hidden"> {spec.unit.long}</span>
                </>
              )}
            </span>
            <Marker rating={reading.rating} />
          </>
        ) : (
          <span className={styles.waiting}>{spec.waiting}</span>
        )}
      </dd>
    </div>
  )
}

function Figure({ label, value }: { label: string; value: string | null }) {
  return (
    <div className={styles.cell}>
      <dt className={styles.label}>{label}</dt>
      <dd className={styles.value}>
        {value ? <span className="tabular">{value}</span> : <span className={styles.waiting}>Measuring</span>}
      </dd>
    </div>
  )
}

export function Telemetry() {
  const { vitals, weight, connection } = useTelemetry()
  const [open, setOpen] = useState(false)
  const gridId = useId()
  const about = weight?.approximate ? 'About ' : ''
  const lit = vitals.lcp

  return (
    <section className={styles.ticket} aria-labelledby="telemetry-heading" data-open={open}>
      <div className={styles.head}>
        <h3 className={styles.heading} id="telemetry-heading">
          This page, right now
        </h3>
        <p className={styles.intro}>Measured in your browser as you read.</p>
        {lit && (
          <p className={styles.summary}>
            Lit in <span className="tabular">{VITALS[0].format(lit.value)}</span>
            <span aria-hidden="true"> s</span>
            <span className="visually-hidden"> seconds</span>
          </p>
        )}
        <button
          type="button"
          className={styles.toggle}
          aria-expanded={open}
          aria-controls={gridId}
          onClick={() => setOpen((value) => !value)}
        >
          {open ? 'Hide' : 'Show'}
          <span className="visually-hidden"> page figures</span>
        </button>
      </div>
      <div className={styles.panel}>
        <dl className={styles.grid} id={gridId}>
          {VITALS.map((spec) => (
            <Vital key={spec.name} spec={spec} reading={vitals[spec.name]} />
          ))}
          <Figure label="Transferred" value={weight ? `${about}${formatBytes(weight.bytes)}` : null} />
          <Figure label="JavaScript" value={weight ? `${about}${formatBytes(weight.scriptBytes)}` : null} />
          <Figure label="Requests" value={weight ? weight.requests.toString() : null} />
          {connection && <Figure label="Connection" value={connection} />}
        </dl>
      </div>
    </section>
  )
}
