import { Postcard } from '@/features/postcard'
import { Contact, Hello, Timeline, structuredDataJson } from '@/features/profile'

export default function Home() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: structuredDataJson() }}
      />
      <Postcard />
      <Hello />
      <Timeline />
      <Contact />
    </>
  )
}
