import { site } from '@/config/site'

const personId = `${site.url}/#person`

export const structuredData = {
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

// "<" is escaped so a value containing "</script>" can never close the tag it is embedded in.
export function structuredDataJson(data: unknown = structuredData) {
  return JSON.stringify(data).replace(/</g, '\\u003c')
}
