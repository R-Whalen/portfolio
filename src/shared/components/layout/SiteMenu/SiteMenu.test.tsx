import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { act } from 'react'
import { describe, expect, it } from 'vitest'
import { mockMatchMedia, mockPopover } from '@/test/browser-mocks'
import { SiteMenu } from './SiteMenu'

const WIDE = '(min-width: 768px)'

function setup() {
  mockPopover()
  const media = mockMatchMedia({ [WIDE]: false })
  const { unmount } = render(
    <>
      <SiteMenu>
        <a href="#about">About</a>
        <a href="#contact">Say hello</a>
      </SiteMenu>
      <button type="button">Next control</button>
    </>,
  )
  const button = screen.getByRole('button', { name: 'Menu' })
  const panel = document.getElementById('site-menu-panel')!
  return { button, panel, unmount, wide: media.query(WIDE) }
}

// A closed [popover] is display: none, so its links are only reachable with hidden: true until it opens.
const link = (name: string) => screen.getByRole('link', { name, hidden: true })
const isOpen = (panel: HTMLElement) => panel.matches(':popover-open')

describe('SiteMenu', () => {
  it('starts closed, with the button pointing at a popover panel', () => {
    const { button, panel } = setup()
    expect(button).toHaveAttribute('aria-expanded', 'false')
    expect(button).toHaveAttribute('popovertarget', 'site-menu-panel')
    expect(panel).toHaveAttribute('popover', 'auto')
    expect(isOpen(panel)).toBe(false)
  })

  it('offers the links in a labelled navigation', () => {
    setup()
    const nav = screen.getByRole('navigation', { name: 'Main (menu)', hidden: true })
    expect(nav).toContainElement(link('About'))
  })

  it('reports expanded while open and collapsed once closed', async () => {
    const { button, panel } = setup()
    await userEvent.click(button)
    expect(isOpen(panel)).toBe(true)
    expect(button).toHaveAttribute('aria-expanded', 'true')

    await userEvent.click(button)
    expect(isOpen(panel)).toBe(false)
    expect(button).toHaveAttribute('aria-expanded', 'false')
  })

  it('closes when a link in the panel is clicked', async () => {
    const { button, panel } = setup()
    await userEvent.click(button)
    await userEvent.click(link('About'))

    expect(isOpen(panel)).toBe(false)
    expect(button).toHaveAttribute('aria-expanded', 'false')
  })

  it('stays open when the panel itself is clicked away from a link', async () => {
    const { button, panel } = setup()
    await userEvent.click(button)
    await userEvent.click(panel)

    expect(isOpen(panel)).toBe(true)
  })

  it('closes when focus moves on to something outside the menu', async () => {
    const { button, panel } = setup()
    await userEvent.click(button)
    link('About').focus()
    act(() => screen.getByRole('button', { name: 'Next control' }).focus())

    expect(isOpen(panel)).toBe(false)
  })

  it('stays open as focus moves between its own links', async () => {
    const { button, panel } = setup()
    await userEvent.click(button)
    link('About').focus()
    act(() => link('Say hello').focus())

    expect(link('Say hello')).toHaveFocus()
    expect(isOpen(panel)).toBe(true)
  })

  it('stays open when focus returns to the menu button', async () => {
    const { button, panel } = setup()
    await userEvent.click(button)
    link('About').focus()
    act(() => button.focus())

    expect(isOpen(panel)).toBe(true)
  })

  it('closes when the viewport grows wide enough for the inline links', async () => {
    const { button, panel, wide } = setup()
    await userEvent.click(button)
    act(() => wide.set(true))

    expect(isOpen(panel)).toBe(false)
    expect(button).toHaveAttribute('aria-expanded', 'false')
  })

  it('stays open while the viewport is still narrow', async () => {
    const { button, panel, wide } = setup()
    await userEvent.click(button)
    act(() => wide.set(false))

    expect(isOpen(panel)).toBe(true)
  })

  it('stops reacting to the viewport after unmount', async () => {
    const { button, panel, wide, unmount } = setup()
    await userEvent.click(button)
    unmount()
    panel.showPopover()
    act(() => wide.set(true))

    expect(isOpen(panel)).toBe(true)
  })
})
