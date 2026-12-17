import { site } from '@/config/site'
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
            Software engineer. I build for the web, from the front end down to the pipelines and architecture that ship
            and hold it.
          </p>
          <div className={styles.actions}>
            <a className={styles.primary} href="#contact">
              Say hello
            </a>
            <a className={styles.secondary} href={site.cv.href}>
              {site.cv.label} (PDF, {site.cv.sizeKb} kB)
            </a>
          </div>
        </div>
        <div className={styles.aside}>
          <PrinterLine />
        </div>
      </div>
      <TurnOverButton />
    </div>
  )
}
