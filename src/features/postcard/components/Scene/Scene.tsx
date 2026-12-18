import { CompactPlates } from './plates/CompactPlates'
import { DesktopPlates } from './plates/DesktopPlates'
import { MobilePlates } from './plates/MobilePlates'
import { StarField } from './plates/StarField'
import styles from './Scene.module.scss'

const ALT =
  'Perch Rock lighthouse and fort at New Brighton, in the style of a 1930s railway poster: at dusk in the dark theme, on a bright morning in the light theme'

export function Scene() {
  return (
    <div className={styles.scene} role="img" aria-label={ALT} data-scene>
      <div className={`${styles.set} ${styles.desktop}`}>
        <DesktopPlates />
      </div>
      <div className={`${styles.set} ${styles.compact}`}>
        <CompactPlates />
      </div>
      <div className={`${styles.set} ${styles.mobile}`}>
        <MobilePlates />
      </div>
      <StarField />
    </div>
  )
}
