import { site } from '@/config/site'
import { Postcard } from '@/features/postcard'
import { Contact, Hello, Timeline } from '@/features/profile'

const person = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: site.name,
  jobTitle: 'Software engineer',
  url: site.url,
  sameAs: [site.github, site.linkedin],
  address: { '@type': 'PostalAddress', addressLocality: 'Liverpool' },
}

export default function Home() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(person).replace(/</g, '\\u003c') }}
      />
      <Postcard />
      <Hello />
      <Timeline />
      <Contact />
    </>
  )
}
