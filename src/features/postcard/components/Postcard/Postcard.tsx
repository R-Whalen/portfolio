import { FlipCard } from '../FlipCard/FlipCard'
import { ParallaxFallback } from '../ParallaxFallback/ParallaxFallback'
import { PostcardBack } from '../PostcardBack/PostcardBack'
import { PostcardFront } from '../PostcardFront/PostcardFront'
import { SceneVisibility } from '../SceneVisibility/SceneVisibility'
import styles from './Postcard.module.scss'

export function Postcard() {
  return (
    <section className={styles.hero} aria-label="A postcard from Rob">
      <FlipCard front={<PostcardFront />} back={<PostcardBack />} />
      <div className={styles.sentinel} data-nav-sentinel aria-hidden="true" />
      <ParallaxFallback />
      <SceneVisibility />
    </section>
  )
}
