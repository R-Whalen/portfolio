import { site } from '@/config/site'
import { Postmark } from '../Postmark/Postmark'
import { SendPostcard } from '../SendPostcard/SendPostcard'
import { Stamp } from '../Stamp/Stamp'
import { Telemetry } from '../Telemetry/Telemetry'
import { TurnBackButton } from '../FlipControls/FlipControls'
import styles from './PostcardBack.module.scss'

const ADDRESS_ID = 'postcard-address'

export function PostcardBack() {
  return (
    <div className={styles.back}>
      <div className={styles.frame}>
        <div className={styles.message}>
          <h2 className={styles.heading} tabIndex={-1} data-flip-focus>
            Greetings from New Brighton
          </h2>
          <TurnBackButton />
          <p className={styles.note}>
            This is Perch Rock at the mouth of the Mersey, a few miles across the water from home. I’m Rob, a software
            engineer in Liverpool. Have a look around, and if you know someone who’d like it, send them this postcard.
          </p>
          <p className={styles.sign}>Rob</p>
        </div>
        <div className={styles.address}>
          <div className={styles.marks}>
            <Postmark />
            <Stamp />
          </div>
          <address className={styles.lines}>
            <span className={`${styles.line} ${styles.blank}`} />
            <span className={`${styles.line} ${styles.url}`} id={ADDRESS_ID}>
              {site.url.replace('https://', '')}
            </span>
            <span className={styles.line}>Liverpool</span>
          </address>
          <SendPostcard url={site.url} addressId={ADDRESS_ID} />
        </div>
        <Telemetry />
      </div>
    </div>
  )
}
