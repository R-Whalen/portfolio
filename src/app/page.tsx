import styles from './page.module.scss'

export default function Home() {
  return (
    <main className={styles.main}>
      <div className={styles.inner}>
        <h1 className={styles.title}>Robert Whalen</h1>
        <p className={styles.lede}>A new portfolio is under construction.</p>
      </div>
    </main>
  )
}
