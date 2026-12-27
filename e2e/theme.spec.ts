import type { Locator, Page } from '@playwright/test'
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

type Colours = Record<'bodyText' | 'h1' | 'h2' | 'link' | 'bodyBackground' | 'headerBackground', number[]>

declare global {
  interface Window {
    readThemeColours: () => Colours
  }
}

// Installs window.readThemeColours, which reads the colours the page is painting right now. WebKit serialises
// lab()/oklch() computed colours differently from Chromium, so they are compared as the pixels a canvas paints. An
// unparseable colour leaves the previous fill, so each read starts from a clear canvas.
async function installColourProbe(page: Page, toggle: Locator) {
  const handles = {
    button: await toggle.elementHandle(),
    h1: await page.getByRole('heading', { level: 1 }).elementHandle(),
    h2: await page.locator('#about').getByRole('heading', { level: 2 }).elementHandle(),
    link: await page.getByRole('main').getByRole('link', { name: 'Say hello' }).first().elementHandle(),
    header: await page.getByRole('banner').elementHandle(),
  }
  await page.evaluate(
    (elements) => {
      const context = document.createElement('canvas').getContext('2d', { willReadFrequently: true })!
      const toRgba = (css: string) => {
        context.clearRect(0, 0, 1, 1)
        context.fillStyle = css
        context.fillRect(0, 0, 1, 1)
        return Array.from(context.getImageData(0, 0, 1, 1).data)
      }
      window.readThemeColours = () => ({
        bodyText: toRgba(getComputedStyle(document.body).color),
        h1: toRgba(getComputedStyle(elements.h1 as Element).color),
        h2: toRgba(getComputedStyle(elements.h2 as Element).color),
        link: toRgba(getComputedStyle(elements.link as Element).color),
        bodyBackground: toRgba(getComputedStyle(document.body).backgroundColor),
        headerBackground: toRgba(getComputedStyle(elements.header as Element).backgroundColor),
      })
    },
    handles as {
      [name in keyof typeof handles]: NonNullable<(typeof handles)[name]>
    },
  )
}

const channelsDiffer = (a: number[], b: number[]) => a.some((channel, index) => Math.abs(channel - b[index]) > 2)

function outOfStep(colours: Colours) {
  return [
    ['h1', colours.bodyText, colours.h1],
    ['section h2', colours.bodyText, colours.h2],
    ['Say hello link', colours.bodyText, colours.link],
    ['header background', colours.bodyBackground, colours.headerBackground],
  ]
    .filter(([, expected, actual]) => channelsDiffer(expected as number[], actual as number[]))
    .map(([name, expected, actual]) => `${name}: body ${expected}, element ${actual}`)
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

  // The fade is a set of CSS transitions on <html>. Pausing them and setting currentTime puts the page at an exact
  // moment of the fade, so these two tests read colours at chosen moments instead of sampling frames the machine may
  // never paint. Everything runs in one task, so no timer or frame can move the fade underneath the reads.
  const fadeMoments = [0, 100, 200, 450, 500, 700, 899, 900]

  async function coloursAtMoments(page: Page, toggle: Locator) {
    await installColourProbe(page, toggle)
    return toggle.evaluate((button, moments) => {
      ;(button as HTMLButtonElement).click()
      const pageFade = document
        .getAnimations()
        .filter(
          (animation) =>
            animation.effect instanceof KeyframeEffect && animation.effect.target === document.documentElement,
        )
      pageFade.forEach((animation) => animation.pause())
      return {
        fades: pageFade.length,
        readings: moments.map((moment) => {
          pageFade.forEach((animation) => (animation.currentTime = moment))
          return { moment, colours: window.readThemeColours() }
        }),
      }
    }, fadeMoments)
  }

  test('text and header colours match the page at every moment of the change', async ({ page }) => {
    const toggle = await openHydratedInLight(page)
    const { fades, readings } = await coloursAtMoments(page, toggle)

    expect(fades, 'transitions the page fade is made of').toBeGreaterThan(0)
    const first = readings[0].colours.bodyBackground
    const last = readings[readings.length - 1].colours.bodyBackground
    expect(channelsDiffer(first, last), 'the page background changed between light and dark').toBe(true)
    const midway = readings
      .filter(({ moment }) => moment === 200 || moment === 450)
      .map(({ colours }) => colours.bodyBackground)
    expect(
      midway.every((background) => channelsDiffer(background, first) && channelsDiffer(background, last)),
      'at 200ms and 450ms the page is between its old and new background',
    ).toBe(true)
    expect(readings.flatMap(({ moment, colours }) => outOfStep(colours).map((line) => `${moment}ms ${line}`))).toEqual(
      [],
    )
  })

  test('the page fades over 900ms on the sunset curve, not 90% done before 500ms', async ({ page }) => {
    const toggle = await openHydratedInLight(page)
    const { readings } = await coloursAtMoments(page, toggle)

    // cubic-bezier(.4,0,.3,1) is 15% of the way at 200ms and 90% at about 604ms, which is worked out by hand from
    // the curve. The earlier 450ms ease-out was complete by 450ms.
    const at = (moment: number) => readings.find((reading) => reading.moment === moment)!.colours.bodyBackground
    const first = at(0)
    const distance = (colour: number[]) =>
      colour.reduce((sum, channel, index) => sum + Math.abs(channel - first[index]), 0)
    const progress = (moment: number) => distance(at(moment)) / distance(at(900))

    expect(progress(200), 'share of the fade done at 200ms').toBeLessThan(0.4)
    expect(progress(500), 'share of the fade done at 500ms').toBeLessThan(0.9)
    expect(progress(700), 'share of the fade done at 700ms').toBeGreaterThanOrEqual(0.9)
  })

  test('nothing trails behind the page when the browser stalls past the end of the change', async ({ page }) => {
    const toggle = await openHydratedInLight(page)
    await installColourProbe(page, toggle)

    // Two frames into the fade the main thread is blocked until after the 1050ms the page allows for it, so no frame
    // paints in between. That is the stall seen on slow runners, made to happen on every machine. Nothing reads a
    // colour during the stall, because a read would force the style update the stall is meant to skip.
    const { light, frames } = await toggle.evaluate(
      (button) =>
        new Promise<{
          light: Colours
          frames: { at: number; colours: Colours }[]
        }>((resolve) => {
          const light = window.readThemeColours()
          const start = performance.now()
          ;(button as HTMLButtonElement).click()
          const frames: { at: number; colours: Colours }[] = []
          const sample = () => {
            const at = performance.now() - start
            frames.push({ at, colours: window.readThemeColours() })
            if (at < 3200) requestAnimationFrame(sample)
            else resolve({ light, frames })
          }
          requestAnimationFrame(() =>
            requestAnimationFrame(() => {
              while (performance.now() - start < 1300) {
                // blocking on purpose
              }
              requestAnimationFrame(sample)
            }),
          )
        }),
    )

    expect(frames.length, 'frames sampled after the stall').toBeGreaterThan(5)
    expect(
      frames.flatMap(({ at, colours }) => outOfStep(colours).map((line) => `${Math.round(at)}ms ${line}`)),
    ).toEqual([])
    expect(
      channelsDiffer(frames[frames.length - 1].colours.bodyBackground, light.bodyBackground),
      'the page ended on the dark background',
    ).toBe(true)
  })

  test('after the change the header fades by itself again', async ({ page }) => {
    const toggle = await openHydratedInLight(page)
    await toggle.click()
    await expect(page.locator('html')).not.toHaveClass(/theme-fade/)

    const header = page.getByRole('banner')
    const headerFade = await header.evaluate((element) => parseFloat(getComputedStyle(element).transitionDuration))
    expect(headerFade, 'header transition duration in seconds').toBeGreaterThan(0)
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
