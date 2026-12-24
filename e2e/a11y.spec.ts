import AxeBuilder from '@axe-core/playwright'
import type { Page } from '@playwright/test'
import { MISSING_PATH, test, expect } from './fixtures'

const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']

async function violations(page: Page) {
  const { violations } = await new AxeBuilder({ page }).withTags(TAGS).analyze()
  return violations.map((violation) => `${violation.id}: ${violation.nodes.map((node) => node.target.join(' ')).join(', ')}`)
}

for (const scheme of ['dark', 'light'] as const) {
  test(`home in the ${scheme} theme has no WCAG 2.2 AA violations`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: scheme })
    await page.goto('/')
    await expect(page.locator('html')).toHaveAttribute('data-theme', scheme)
    expect(await violations(page)).toEqual([])
  })
}

test('the back of the card has no violations', async ({ page, isMobile }) => {
  test.skip(isMobile, 'covered once, on desktop')
  await page.goto('/')
  await page.getByRole('button', { name: 'Turn the postcard over' }).click()
  await expect(page.locator('[data-flipped]')).toHaveAttribute('data-flipped', 'true')
  expect(await violations(page)).toEqual([])
})

test('the open mobile menu has no violations', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'the menu only exists on the phone layout')
  await page.goto('/')
  await page.getByRole('button', { name: 'Menu' }).click()
  await expect(page.getByRole('navigation', { name: 'Main (menu)' })).toBeVisible()
  expect(await violations(page)).toEqual([])
})

test('the 404 page has no violations', async ({ page, isMobile }) => {
  test.skip(isMobile, 'covered once, on desktop')
  await page.goto(MISSING_PATH)
  expect(await violations(page)).toEqual([])
})
