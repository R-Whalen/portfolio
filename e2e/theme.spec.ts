import { test, expect } from './fixtures'

// The system preference deciding the theme is proved in a real browser by the light-theme axe test; the branch
// itself is unit-tested.
test.describe('theme', { tag: '@desktop' }, () => {
  test('a stored theme is applied before hydration, so there is no flash', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'dark' }) // so the system preference cannot produce light by accident
    await page.addInitScript(() => localStorage.setItem('theme', 'light'))
    await page.addInitScript(() => {
      document.addEventListener('DOMContentLoaded', () => {
        ;(window as unknown as { themeAtParse: string | undefined }).themeAtParse = document.documentElement.dataset.theme
      })
    })
    await page.goto('/')
    expect(await page.evaluate(() => (window as unknown as { themeAtParse?: string }).themeAtParse)).toBe('light')
  })

  test('the toggle switches theme and browser colour, and the choice survives a reload', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'dark' })
    await page.goto('/')
    const html = page.locator('html')
    const themeColor = page.locator('meta[name="theme-color"]')
    await expect(html).toHaveAttribute('data-theme', 'dark')
    const darkColor = await themeColor.getAttribute('content')

    await page.getByRole('button', { name: 'Switch to light theme' }).click()
    await expect(html).toHaveAttribute('data-theme', 'light')
    await expect(page.getByRole('button', { name: 'Switch to dark theme' })).toBeVisible()
    await expect(themeColor).not.toHaveAttribute('content', darkColor!)

    await page.reload()
    await expect(html).toHaveAttribute('data-theme', 'light')
  })
})
