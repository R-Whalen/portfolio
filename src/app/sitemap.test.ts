import { describe, it, expect } from 'vitest'
import { site } from '@/config/site'
import sitemap from './sitemap'

describe('sitemap', () => {
  it('lists the canonical home page', () => {
    expect(sitemap()).toEqual([{ url: site.url, changeFrequency: 'monthly', priority: 1 }])
  })
})
