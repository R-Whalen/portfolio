import { site } from '@/config/site'
import { Postcard } from '@/features/postcard'
import { Contact, Hello, Timeline } from '@/features/profile'

const personId = `${site.url}/#person`

const structuredData = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebSite',
      '@id': `${site.url}/#website`,
      name: site.name,
      url: site.url,
      about: { '@id': personId },
    },
    {
      '@type': 'Person',
      '@id': personId,
      name: site.name,
      alternateName: site.shortName,
      jobTitle: 'Software engineer',
      url: site.url,
      sameAs: [site.github, site.linkedin],
      address: { '@type': 'PostalAddress', addressLocality: 'Liverpool' },
    },
  ],
}

export default function Home() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, '\\u003c') }}
      />
      <Postcard />
      <Hello />
      <Timeline />
      <Contact />
    </>
  )
}
