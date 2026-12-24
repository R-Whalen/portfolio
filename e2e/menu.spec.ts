import { test, expect } from './fixtures'

test.describe('mobile menu', () => {
  test.skip(({ isMobile }) => !isMobile, 'the menu only exists below 768px')

  test('opens, closes on Escape, and closes when a link is chosen', async ({ page }) => {
    await page.goto('/')
    const button = page.getByRole('button', { name: 'Menu' })
    const panel = page.getByRole('navigation', { name: 'Main (menu)' })

    await button.click()
    await expect(button).toHaveAttribute('aria-expanded', 'true')
    await expect(panel).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(button).toHaveAttribute('aria-expanded', 'false')
    await expect(panel).toBeHidden()

    await button.click()
    await panel.getByRole('link', { name: 'Timeline' }).click()
    await expect(button).toHaveAttribute('aria-expanded', 'false')
    await expect(page).toHaveURL(/#timeline$/)
  })

  test('closes when the viewport grows to the wide layout', async ({ page }) => {
    await page.goto('/')
    const button = page.getByRole('button', { name: 'Menu', includeHidden: true })
    await button.click()
    await expect(button).toHaveAttribute('aria-expanded', 'true')
    await page.setViewportSize({ width: 800, height: 664 })
    await expect(button).toHaveAttribute('aria-expanded', 'false')
  })
})
