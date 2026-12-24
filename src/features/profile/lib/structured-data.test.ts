import { describe, expect, it } from 'vitest'
import { structuredData, structuredDataJson } from './structured-data'

// The literal is the contract: it is the JSON-LD search engines have indexed, captured from the live build before
// the builder moved out of app/page.tsx. Changing it changes what the site tells crawlers.
const PUBLISHED_JSON_LD =
  '{"@context":"https://schema.org","@graph":[{"@type":"WebSite","@id":"https://www.robert-whalen.dev/#website","name":"Robert Whalen","url":"https://www.robert-whalen.dev","about":{"@id":"https://www.robert-whalen.dev/#person"}},{"@type":"Person","@id":"https://www.robert-whalen.dev/#person","name":"Robert Whalen","alternateName":"Rob Whalen","jobTitle":"Software engineer","url":"https://www.robert-whalen.dev","sameAs":["https://github.com/R-Whalen","https://www.linkedin.com/in/robert-whalen-40a404217"],"address":{"@type":"PostalAddress","addressLocality":"Liverpool"}}]}'

describe('structuredDataJson', () => {
  it('produces exactly the JSON-LD the site has always published', () => {
    expect(structuredDataJson()).toBe(PUBLISHED_JSON_LD)
  })

  it('escapes every "<" so the payload cannot close its script tag', () => {
    const json = structuredDataJson({ name: '</script><script>alert(1)</script>' })
    expect(json).not.toContain('<')
    expect(json).toContain('\\u003c/script>')
    expect(JSON.parse(json)).toEqual({ name: '</script><script>alert(1)</script>' })
  })
})

describe('structuredData', () => {
  it('links the website to the person it is about by id', () => {
    const [website, person] = structuredData['@graph']
    expect(website.about).toEqual({ '@id': person['@id'] })
    expect(person['@type']).toBe('Person')
  })
})
