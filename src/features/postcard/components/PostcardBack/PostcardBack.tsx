import { site } from '@/config/site'
import { getLiverpoolWeather } from '../../lib/weather'
import { Postmark } from '../Postmark/Postmark'
import { PostScript } from '../PostScript/PostScript'
import { Stamp } from '../Stamp/Stamp'
import { Telemetry } from '../Telemetry/Telemetry'
import { TurnBackButton } from '../FlipControls/FlipControls'
import styles from './PostcardBack.module.scss'

export async function PostcardBack() {
  const weather = await getLiverpoolWeather()

  return (
    <div className={styles.back}>
      <div className={styles.frame}>
        <div className={styles.message}>
          <h2 className={styles.heading} tabIndex={-1} data-flip-focus>
            Greetings from the Mersey
          </h2>
          <TurnBackButton />
          <p className={styles.note}>
            This is Perch Rock at the mouth of the Mersey, a few miles across the water from home in Liverpool.
          </p>
          <p className={styles.note}>
            Lately I’ve been working out how AI changes the whole of how software gets made, not just the front end,
            and it feels like someone’s finally handed us Archimedes’ lever. I’m happiest picking a problem like that
            apart until it all fits together and I can tie it off with a bow. The same itch has me teaching myself
            electric guitar from tabs, and one day I’ll get through Master of Puppets without messing it up.
          </p>
          <p className={styles.note}>Have a look around, and if you’d like to talk, write back.</p>
          <p className={styles.sign}>Rob</p>
          <PostScript weather={weather} />
        </div>
        <div className={styles.address}>
          <div className={styles.marks}>
            <Postmark />
            <Stamp />
          </div>
          <address className={styles.lines}>
            <span className={`${styles.line} ${styles.name}`}>{site.name}</span>
            <span className={styles.line}>{new URL(site.url).hostname.replace(/^www\./, '')}</span>
            <span className={styles.line}>Liverpool</span>
            <span className={styles.line}>United Kingdom</span>
          </address>
          <a className={styles.writeBack} href={`mailto:${site.email}`}>
            Write back by email
          </a>
        </div>
        <Telemetry />
      </div>
    </div>
  )
}
