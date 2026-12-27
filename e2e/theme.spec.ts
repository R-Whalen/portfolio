import type { Page } from '@playwright/test'
import { test, expect } from './fixtures'

// Safari and Chromium diverge on theme-change animation (view transitions, `@property` interpolation), and the
// reported bug reproduces only in WebKit. Each test starts in light, so the change under test is light to dark.
async function openHydratedInLight(page: Page) {
  await page.emulateMedia({ colorScheme: 'light' })
  await page.goto('/')
  // Both controls exist only once React has hydrated, so a click before this would do nothing.
  await expect(page.getByRole('button', { name: 'Turn the postcard over' })).toBeVisible()
  const toggle = page.getByRole('button', { name: 'Switch to dark theme' })
  await expect(toggle).toBeVisible()
  return toggle
}

test.describe('theme toggle icons', { tag: '@desktop' }, () => {
  for (const scheme of ['light', 'dark'] as const) {
    test(`exactly one icon is visible at rest in the ${scheme} theme`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: scheme })
      await page.goto('/')
      const toggle = page.getByRole('button', { name: /^Switch to (light|dark) theme$/ })
      await expect(toggle).toBeVisible()

      const visibleIcons = await toggle.locator('svg').evaluateAll(
        (icons) =>
          icons.filter((icon) => {
            const style = getComputedStyle(icon)
            return style.display !== 'none' && style.visibility !== 'hidden' && parseFloat(style.opacity) > 0.5
          }).length,
      )
      expect(visibleIcons).toBe(1)
    })
  }
})

test.describe('theme change in WebKit', { tag: '@webkit' }, () => {
  test('the sunset plays for its full 1500ms instead of snapping to dusk early', async ({ page }) => {
    const toggle = await openHydratedInLight(page)

    // Easing alone puts 0.99 of the way at about 1330ms; a view transition ending at about 530ms would beat 1200.
    const reachedDusk = await toggle.evaluate(
      (button) =>
        new Promise<number | null>((resolve) => {
          const scene = document.querySelector('[data-scene]')!
          const start = performance.now()
          ;(button as HTMLButtonElement).click()
          const sample = () => {
            const elapsed = performance.now() - start
            if (parseFloat(getComputedStyle(scene).getPropertyValue('--scene-dusk')) >= 0.99) return resolve(elapsed)
            if (elapsed > 4000) return resolve(null)
            requestAnimationFrame(sample)
          }
          requestAnimationFrame(sample)
        }),
    )

    expect(reachedDusk, 'time at which --scene-dusk reached 0.99, in ms').not.toBeNull()
    expect(reachedDusk!).toBeGreaterThanOrEqual(1200)
  })

  test('text and header colours move in step with the page on every frame of the change', async ({ page }) => {
    const toggle = await openHydratedInLight(page)
    const handles = {
      button: await toggle.elementHandle(),
      h1: await page.getByRole('heading', { level: 1 }).elementHandle(),
      h2: await page.locator('#about').getByRole('heading', { level: 2 }).elementHandle(),
      link: await page.getByRole('main').getByRole('link', { name: 'Say hello' }).first().elementHandle(),
      header: await page.getByRole('banner').elementHandle(),
    }

    const frames = await page.evaluate(
      (elements) =>
        new Promise<{ t: number; colours: Record<string, number[]> }[]>((resolve) => {
          // WebKit serialises lab()/oklch() computed colours differently from Chromium, so compare the pixels a canvas
          // paints. An unparseable colour leaves the previous fill, so each read starts from a clear, distinct canvas.
          const context = document.createElement('canvas').getContext('2d', { willReadFrequently: true })!
          const toRgba = (css: string) => {
            context.clearRect(0, 0, 1, 1)
            context.fillStyle = css
            context.fillRect(0, 0, 1, 1)
            return Array.from(context.getImageData(0, 0, 1, 1).data)
          }
          const read = () => ({
            bodyText: toRgba(getComputedStyle(document.body).color),
            h1: toRgba(getComputedStyle(elements.h1).color),
            h2: toRgba(getComputedStyle(elements.h2).color),
            link: toRgba(getComputedStyle(elements.link).color),
            bodyBackground: toRgba(getComputedStyle(document.body).backgroundColor),
            headerBackground: toRgba(getComputedStyle(elements.header).backgroundColor),
          })
          const frames = [{ t: 0, colours: read() }]
          const start = performance.now()
          ;(elements.button as HTMLButtonElement).click()
          const sample = () => {
            const t = performance.now() - start
            frames.push({ t, colours: read() })
            if (t < 1800) requestAnimationFrame(sample)
            else resolve(frames)
          }
          requestAnimationFrame(sample)
        }),
      handles as { [name in keyof typeof handles]: NonNullable<(typeof handles)[name]> },
    )

    const differs = (a: number[], b: number[]) => a.some((channel, index) => Math.abs(channel - b[index]) > 2)
    const mismatches = frames.flatMap(({ t, colours }) =>
      [
        ['h1', colours.bodyText, colours.h1],
        ['section h2', colours.bodyText, colours.h2],
        ['Say hello link', colours.bodyText, colours.link],
        ['header background', colours.bodyBackground, colours.headerBackground],
      ]
        .filter(([, expected, actual]) => differs(expected as number[], actual as number[]))
        .map(([name, expected, actual]) => `${name} at ${Math.round(t)}ms: body ${expected}, element ${actual}`),
    )
    const first = frames[0].colours.bodyBackground
    const last = frames[frames.length - 1].colours.bodyBackground
    const inBetween = frames.filter(({ colours }) => differs(colours.bodyBackground, first) && differs(colours.bodyBackground, last))

    // The page follows the sunset's cubic-bezier(.4,0,.3,1) over 900ms: 15% at 200ms, 71% at 450ms and 90% at about
    // 604ms. The earlier 450ms ease-out was past 90% before 450ms, so 500ms separates the two with margin.
    const distance = (colour: number[]) => colour.reduce((sum, channel, index) => sum + Math.abs(channel - first[index]), 0)
    const reachedNinetyPercent = frames.find(({ colours }) => distance(colours.bodyBackground) >= 0.9 * distance(last))

    expect(differs(first, last), 'the page background changed between light and dark').toBe(true)
    expect.soft(reachedNinetyPercent?.t, 'ms at which the page background was 90% of the way').toBeGreaterThanOrEqual(500)
    expect.soft(inBetween.length, 'frames between the old and new page background').toBeGreaterThan(0)
    expect.soft(mismatches, 'elements out of step with the body').toEqual([])
  })

  test('toggling back mid-fade ends on the original colours and sunrise, with the fade class gone', async ({ page }) => {
    const toggle = await openHydratedInLight(page)
    const palette = () =>
      page.evaluate(() => ({
        text: getComputedStyle(document.body).color,
        background: getComputedStyle(document.body).backgroundColor,
        dusk: getComputedStyle(document.querySelector('[data-scene]')!).getPropertyValue('--scene-dusk'),
      }))
    const light = await palette()
    expect(light.dusk).toBe('0')

    await toggle.evaluate(
      (button) =>
        new Promise<void>((resolve) => {
          const start = performance.now()
          ;(button as HTMLButtonElement).click()
          const wait = () => {
            if (performance.now() - start < 200) return requestAnimationFrame(wait)
            ;(button as HTMLButtonElement).click()
            resolve()
          }
          requestAnimationFrame(wait)
        }),
    )

    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
    await expect(page.locator('html')).not.toHaveClass(/theme-fade/)
    await expect.poll(palette).toEqual(light)
  })

  test('a theme change does not cut a card flip short', async ({ page }) => {
    const toggle = await openHydratedInLight(page)
    const flip = page.getByRole('button', { name: 'Turn the postcard over' })
    // The element that turns is the card's third wrapper (card > tilt > nudge > flipper); its class names are hashed.
    const handles = {
      button: await toggle.elementHandle(),
      flip: await flip.elementHandle(),
      flipper: await page.locator('[data-flipped] > div > div > div').elementHandle(),
    }

    // The flip is 700ms. cos <= -0.99 means 171.9 of 180 degrees, 95.5% progress, which cubic-bezier(.65,0,.35,1) reaches
    // at about 555ms undisturbed. The theme changes straight after the flip starts, so a transition cut short finishes
    // far earlier (42ms measured); 500ms leaves margin for frame timing.
    const finishedAt = await page.evaluate(
      (elements) =>
        new Promise<number | null>((resolve) => {
          const start = performance.now()
          ;(elements.flip as HTMLButtonElement).click()
          ;(elements.button as HTMLButtonElement).click()
          const sample = () => {
            const elapsed = performance.now() - start
            const matrix = new DOMMatrixReadOnly(getComputedStyle(elements.flipper).transform)
            if (matrix.m11 <= -0.99) return resolve(elapsed)
            if (elapsed > 3000) return resolve(null)
            requestAnimationFrame(sample)
          }
          requestAnimationFrame(sample)
        }),
      handles as { [name in keyof typeof handles]: NonNullable<(typeof handles)[name]> },
    )

    expect(finishedAt, 'time at which the card finished turning, in ms').not.toBeNull()
    expect(finishedAt!).toBeGreaterThanOrEqual(500)
  })
})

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
