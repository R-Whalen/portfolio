import { test, expect } from './fixtures'

test('turning the card over moves focus to the back, and Escape returns it to the trigger', async ({ page }) => {
  await page.goto('/')
  const card = page.locator('[data-flipped]')
  const trigger = page.getByRole('button', { name: 'Turn the postcard over' })

  await trigger.focus()
  await page.keyboard.press('Enter')
  await expect(card).toHaveAttribute('data-flipped', 'true')
  await expect(page.getByRole('heading', { name: 'Greetings from the Mersey' })).toBeFocused()
  await expect(page.getByText(/^P\.S\. /)).toBeVisible()

  await page.keyboard.press('Escape')
  await expect(card).toHaveAttribute('data-flipped', 'false')
  await expect(trigger).toBeFocused()
})

test('the keyboard-only Turn back button turns the card over again', async ({ page, isMobile }) => {
  test.skip(isMobile, 'viewport-independent, so one project is enough')
  await page.goto('/')
  await page.getByRole('button', { name: 'Turn the postcard over' }).click()
  await page.keyboard.press('Tab')
  await expect(page.getByRole('button', { name: 'Turn back' })).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page.locator('[data-flipped]')).toHaveAttribute('data-flipped', 'false')
})

test('the telemetry figures open and close on the phone layout', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'the toggle is only shown on the phone layout')
  await page.goto('/')
  await page.getByRole('button', { name: 'Turn the postcard over' }).click()
  const toggle = page.getByRole('button', { name: /^(Show|Hide) ?page figures$/ })
  await expect(toggle).toHaveAttribute('aria-expanded', 'false')
  await toggle.click()
  await expect(toggle).toHaveAttribute('aria-expanded', 'true')
  await expect(page.getByText('Transferred')).toBeVisible()
  await toggle.click()
  await expect(toggle).toHaveAttribute('aria-expanded', 'false')
})

test.describe('reduced motion', () => {
  test.skip(({ isMobile }) => isMobile, 'a form factor does not change the nudge logic')
  test.use({ reducedMotion: 'reduce' })

  test('the card is never nudged', async ({ page }) => {
    await page.goto('/')
    await page.waitForTimeout(3500) // the nudge fires after 3 s; this is the one wait that proves an absence
    await expect(page.locator('[data-nudging="true"]')).toHaveCount(0)
  })
})

test('the header lights once the postcard has scrolled under it', async ({ page }) => {
  await page.goto('/')
  const header = page.getByRole('banner')
  await expect(header).toHaveAttribute('data-lit', 'false')
  await page.locator('#about').scrollIntoViewIfNeeded()
  await expect(header).toHaveAttribute('data-lit', 'true')
  await page.evaluate(() => window.scrollTo(0, 0))
  await expect(header).toHaveAttribute('data-lit', 'false')
})
