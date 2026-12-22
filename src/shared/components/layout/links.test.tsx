import { render, screen, within } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { nav, site } from '@/config/site'
import { SiteFooter } from './SiteFooter/SiteFooter'
import { SiteHeader } from './SiteHeader/SiteHeader'

vi.mock('next/navigation', () => ({ usePathname: () => '/' }))

// Link contracts: hrefs come from config, and the CV link says what it is.
describe('header links', () => {
  it('has a landmark, a home link, and the nav in both the bar and the menu panel', () => {
    render(<SiteHeader />)
    expect(screen.getByRole('banner')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: `${site.name}, home` })).toHaveAttribute('href', '/')

    const hrefs = (nav: HTMLElement) => within(nav).getAllByRole('link', { hidden: true }).map((a) => a.getAttribute('href'))
    const expected = nav.map((item) => item.href)
    expect(hrefs(screen.getByRole('navigation', { name: 'Main' }))).toEqual(expected)
    expect(hrefs(screen.getByRole('navigation', { name: 'Main (menu)', hidden: true }))).toEqual(expected)
  })
})

describe('footer links', () => {
  it('point at the profiles, email and CV from the site config', () => {
    render(<SiteFooter />)
    expect(screen.getByRole('link', { name: 'GitHub' })).toHaveAttribute('href', site.github)
    expect(screen.getByRole('link', { name: 'LinkedIn' })).toHaveAttribute('href', site.linkedin)
    expect(screen.getByRole('link', { name: 'Email' })).toHaveAttribute('href', `mailto:${site.email}`)

    const cv = screen.getByRole('link', { name: /^CV/ })
    expect(cv).toHaveAttribute('href', site.cv.href)
    expect(cv).toHaveAccessibleName(new RegExp(`PDF, ${site.cv.sizeKb} kB`))
  })
})
