import type { CSSProperties } from 'react'
import { nextStop, stops, type YearMonth } from '@/data/timeline'
import { SectionHeading } from '@/shared/components/ui/SectionHeading'
import styles from './Timeline.module.scss'

// The line runs past today to the next stop, so the solid line ends (and the dashes start) at the build date.
const RUN_ON_YEARS = 0.7

const toYears = ({ year, month }: YearMonth) => year + (month - 1) / 12

// Schematic, like a real line diagram: main-line stations are evenly spaced so their labels can never collide,
// and anything between two stations (the branch, today) is placed by time within that segment.
function lineScale() {
  const today = new Date()
  const now = toYears({ year: today.getFullYear(), month: today.getMonth() + 1 })
  const stations = [...new Set(stops.filter((stop) => stop.line === 'main').map((stop) => toYears(stop.at)))]
  const points = [...stations, now + RUN_ON_YEARS]
  const segments = points.length - 1

  const place = (years: number) => {
    const i = Math.max(0, points.findLastIndex((point, index) => point <= years && index < segments))
    return (i + (years - points[i]) / (points[i + 1] - points[i])) / segments
  }

  return { position: (at: YearMonth) => place(toYears(at)), now: place(now) }
}

const branchStart = stops.find((stop) => stop.line === 'branch')?.at
const branchFrom = branchStart && stops.findLast((stop) => stop.line === 'main' && toYears(stop.at) <= toYears(branchStart))?.at

export function Timeline() {
  const { position, now } = lineScale()
  const branchAt = branchStart ? position(branchStart) : now
  const mapStyle = {
    '--now': now,
    '--branch-at': branchAt,
    '--branch-from': branchFrom ? position(branchFrom) : branchAt,
  } as CSSProperties

  return (
    <section id="timeline" aria-labelledby="timeline-heading" className={styles.section}>
      <SectionHeading id="timeline-heading">a brief timeline</SectionHeading>
      <div className={styles.map} style={mapStyle}>
        <div className={styles.track} aria-hidden="true">
          <span className={styles.run} />
          <span className={styles.runOn} />
          {branchStart && (
            <>
              <span className={styles.branch} />
              <span className={styles.branchOn} />
            </>
          )}
        </div>
        <ol className={styles.stops}>
          {stops.map((stop) => (
            <li
              key={stop.name}
              className={styles.stop}
              data-kind={stop.kind}
              data-line={stop.line}
              data-side={stop.side}
              data-stacked={stop.stacked}
              style={{ '--at': position(stop.at) } as CSSProperties}
            >
              <span className={styles.marker} aria-hidden="true" />
              <span className={styles.label}>
                <span className={styles.name}>{stop.name}</span>
                <span className={styles.meta}>
                  <time>{stop.date}</time>
                  {stop.detail && <> · {stop.detail}</>}
                </span>
              </span>
            </li>
          ))}
          <li className={styles.stop} data-kind="terminus" data-line="main" data-side="above" style={{ '--at': 1 } as CSSProperties}>
            <span className={styles.marker} aria-hidden="true">
              ?
            </span>
            <span className={styles.label}>
              <span className={styles.name} aria-hidden="true">
                {nextStop.label}
              </span>
              <span className="visually-hidden">{nextStop.srName}</span>
            </span>
          </li>
        </ol>
      </div>
    </section>
  )
}
