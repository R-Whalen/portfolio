import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { mockMatchMedia } from '@/test/browser-mocks'
import { ThemeToggle } from './ThemeToggle'

const LIGHT = '(prefers-color-scheme: light)'
const REDUCED = '(prefers-reduced-motion: reduce)'
const root = document.documentElement

function setup(options: { systemLight?: boolean; theme?: 'light' | 'dark'; stored?: 'light' | 'dark' } = {}) {
  const media = mockMatchMedia({ [LIGHT]: options.systemLight ?? false, [REDUCED]: true })
  if (options.theme) root.setAttribute('data-theme', options.theme)
  if (options.stored) localStorage.setItem('theme', options.stored)
  render(<ThemeToggle />)
  return { media, system: media.query(LIGHT) }
}

describe('ThemeToggle', () => {
  it('offers the opposite of the current theme', async () => {
    setup({ theme: 'dark' })
    expect(await screen.findByRole('button', { name: 'Switch to light theme' })).toBeInTheDocument()
  })

  it('applies and stores the opposite theme on click, then flips its label', async () => {
    setup({ theme: 'dark' })
    await userEvent.click(await screen.findByRole('button', { name: 'Switch to light theme' }))

    expect(root).toHaveAttribute('data-theme', 'light')
    expect(localStorage.getItem('theme')).toBe('light')
    expect(await screen.findByRole('button', { name: 'Switch to dark theme' })).toBeInTheDocument()
  })

  it('follows the system theme while nothing is stored', async () => {
    const { system } = setup({ theme: 'dark' })
    system.set(true)

    expect(root).toHaveAttribute('data-theme', 'light')
    expect(await screen.findByRole('button', { name: 'Switch to dark theme' })).toBeInTheDocument()
  })

  it('ignores system changes once the visitor has chosen', async () => {
    const { system } = setup({ theme: 'dark', stored: 'dark' })
    await screen.findByRole('button', { name: 'Switch to light theme' })
    system.set(true)

    expect(root).toHaveAttribute('data-theme', 'dark')
  })

  it('stops listening to the system when unmounted', () => {
    const media = mockMatchMedia({ [LIGHT]: false })
    root.setAttribute('data-theme', 'dark')
    const { unmount } = render(<ThemeToggle />)
    unmount()
    media.query(LIGHT).set(true)

    expect(root).toHaveAttribute('data-theme', 'dark')
  })
})
