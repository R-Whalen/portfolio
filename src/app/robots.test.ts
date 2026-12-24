import { describe, it, expect } from 'vitest'
import robots from './robots'

describe('robots', () => {
  it('allows every crawler everywhere and points at the sitemap on the canonical host', () => {
    expect(robots()).toEqual({
      rules: { userAgent: '*', allow: '/' },
      sitemap: 'https://www.robert-whalen.dev/sitemap.xml',
    })
  })
})
