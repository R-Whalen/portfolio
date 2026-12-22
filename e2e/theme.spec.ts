import { test, expect } from './fixtures'

test.skip(({ isMobile }) => isMobile, 'viewport-independent, so one project is enough')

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

test('with nothing stored the system preference decides the theme', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, colorScheme: 'light' })
  const page = await context.newPage()
  await page.goto('/')
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
  await context.close()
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
