import { Postcard } from '@/features/postcard'
import { Beliefs, Contact, Hello, Now, Timeline, Work } from '@/features/profile'

export default function Home() {
  return (
    <>
      <Postcard />
      <Hello />
      <Beliefs />
      <Now />
      <Work />
      <Timeline />
      <Contact />
    </>
  )
}
