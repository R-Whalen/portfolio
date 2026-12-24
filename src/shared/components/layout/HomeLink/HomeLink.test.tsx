import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { mockPopover } from '@/test/browser-mocks'
import { HomeLink } from './HomeLink'

let scrollTo: ReturnType<typeof vi.fn>

beforeEach(() => {
  scrollTo = vi.fn()
  vi.stubGlobal('scrollTo', scrollTo)
  window.history.replaceState(null, '', '/')
})

const link = () => screen.getByRole('link', { name: 'Home' })

describe('HomeLink', () => {
  it('on the home page scrolls to the top, drops a stale fragment, keeps the query and closes the menu', async () => {
    mockPopover()
    window.history.replaceState(null, '', '/?ref=card#contact')
    render(
      <>
        <div popover="auto" id="menu" />
        <HomeLink aria-label="Home" />
      </>,
    )
    const menu = document.getElementById('menu')!
    menu.showPopover()
    await userEvent.click(link())

    expect(scrollTo).toHaveBeenCalledWith({ top: 0 })
    expect(window.location.pathname + window.location.search + window.location.hash).toBe('/?ref=card')
    expect(menu.matches(':popover-open')).toBe(false)
  })

  it('leaves navigation to the router on another page', async () => {
    window.history.replaceState(null, '', '/elsewhere')
    render(<HomeLink aria-label="Home" />)
    await userEvent.click(link())

    expect(scrollTo).not.toHaveBeenCalled()
  })

  it('leaves a modified click, such as open in new tab, to the browser', async () => {
    render(<HomeLink aria-label="Home" />)
    document.addEventListener('click', (event) => event.preventDefault())
    const user = userEvent.setup()
    await user.keyboard('{Control>}')
    await user.click(link())

    expect(scrollTo).not.toHaveBeenCalled()
  })
})
