import { test, expect } from './fixtures'

test('the card turns over and back by keyboard, with focus following it', async ({ page }) => {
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

  await page.keyboard.press('Enter')
  await page.keyboard.press('Tab')
  await expect(page.getByRole('button', { name: 'Turn back' })).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(card).toHaveAttribute('data-flipped', 'false')
  await expect(trigger).toBeFocused()
})

test('the telemetry figures open and close on the phone layout', { tag: '@phone' }, async ({ page }) => {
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

test.describe('reduced motion', { tag: '@desktop' }, () => {
  test.use({ reducedMotion: 'reduce' })

  // Two traps for an absence test. The fake clock keeps running in real time after install(), so time is advanced in
  // steps with an observer delivery between them, letting any timer be set before it is run past. And the nudge ends
  // by itself, so a web-first `toHaveCount(0)` would wait it out and pass; a recorder catches it ever having started.
  test('the card is never nudged', async ({ page }) => {
    await page.addInitScript(() => {
      const recorder = window as unknown as { nudged: boolean }
      recorder.nudged = false
      new MutationObserver((records) => {
        if (records.some((record) => (record.target as HTMLElement).dataset.nudging === 'true')) recorder.nudged = true
      }).observe(document, { subtree: true, attributes: true, attributeFilter: ['data-nudging'] })
    })
    const observerDelivered = () =>
      page.evaluate(
        () =>
          new Promise<void>((resolve) => {
            const probe = new IntersectionObserver(() => {
              probe.disconnect()
              resolve()
            })
            probe.observe(document.body)
          }),
      )

    await page.clock.install()
    await page.goto('/')
    await expect(page.getByRole('button', { name: 'Turn the postcard over' })).toBeVisible()
    for (let second = 0; second < 4; second++) {
      await observerDelivered()
      await page.clock.runFor(1000) // four seconds in all, past the 3 s nudge delay
    }
    await observerDelivered()
    expect(await page.evaluate(() => (window as unknown as { nudged: boolean }).nudged)).toBe(false)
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
