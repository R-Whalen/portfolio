import { describe, it, expect } from 'vitest'
import { site } from '@/config/site'
import robots from './robots'

describe('robots', () => {
  it('allows every crawler everywhere and points at the sitemap on the canonical host', () => {
    expect(robots()).toEqual({
      rules: { userAgent: '*', allow: '/' },
      sitemap: `${site.url}/sitemap.xml`,
    })
  })
})
