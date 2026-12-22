import { describe, it, expect } from 'vitest'
import sitemap from './sitemap'

describe('sitemap', () => {
  it('lists the canonical home page', () => {
    expect(sitemap()).toEqual([{ url: 'https://www.robert-whalen.dev', changeFrequency: 'monthly', priority: 1 }])
  })
})
