import styles from './Stamp.module.scss'

const STEP = 8
const holes = (count: number) => Array.from({ length: count }, (_, i) => 4 + i * STEP)

export function Stamp() {
  return (
    <svg className={styles.stamp} viewBox="0 0 72 88" aria-hidden="true" focusable="false">
      <rect className={styles.paper} width="72" height="88" />
      <rect className={styles.sky} x="8" y="8" width="56" height="72" />
      <rect className={styles.skyLow} x="8" y="46" width="56" height="12" />
      <rect className={styles.sea} x="8" y="58" width="56" height="22" />
      <polygon className={styles.rock} points="22,64 27,58 45,58 52,64" />
      <polygon className={styles.lighthouse} points="32,58 40,58 38.4,27 33.6,27" />
      <polygon className={styles.shade} points="37,58 40,58 38.4,27 37,27" />
      <rect className={styles.glass} x="33" y="22" width="6" height="5" />
      <path className={styles.ink} d="M31.5 22h9v-1.6h-9zM32.5 20.4h7L36 15.5z" />
      <rect className={styles.ink} x="8" y="76" width="56" height="4" />
      {holes(9).map((x) => (
        <g key={x}>
          <circle className={styles.hole} cx={x} cy="0" r="2.6" />
          <circle className={styles.hole} cx={x} cy="88" r="2.6" />
        </g>
      ))}
      {holes(11).map((y) => (
        <g key={y}>
          <circle className={styles.hole} cx="0" cy={y} r="2.6" />
          <circle className={styles.hole} cx="72" cy={y} r="2.6" />
        </g>
      ))}
    </svg>
  )
}
