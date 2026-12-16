import { PrinterLine } from '../PrinterLine/PrinterLine'
import { Scene } from '../Scene/Scene'
import { TurnOverButton } from '../FlipControls/FlipControls'
import styles from './PostcardFront.module.scss'

export function PostcardFront() {
  return (
    <div className={styles.poster}>
      <Scene />
      <div className={styles.band}>
        <div>
          <h1 className={styles.name}>Robert Whalen</h1>
          <p className={styles.sub}>
            Software engineer in Liverpool. Fast, well-made things for the web, from the front end down.
          </p>
        </div>
        <div className={styles.aside}>
          <PrinterLine />
          <div className={styles.flip}>
            <TurnOverButton />
          </div>
        </div>
      </div>
    </div>
  )
}
