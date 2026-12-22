import { MISSING_PATH, test, expect } from './fixtures'

test('home page has its landmarks, one h1, working nav and a skip link', async ({ page, isMobile }) => {
  await page.goto('/')

  await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1)
  await expect(page.getByRole('banner')).toBeVisible()
  await expect(page.getByRole('main')).toBeAttached()
  await expect(page.getByRole('contentinfo')).toBeAttached()

  await page.keyboard.press('Tab')
  const skip = page.getByRole('link', { name: 'Skip to content' })
  await expect(skip).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(/#main$/)

  const nav = isMobile ? page.getByRole('navigation', { name: 'Main (menu)' }) : page.getByRole('navigation', { name: 'Main', exact: true })
  if (isMobile) await page.getByRole('button', { name: 'Menu' }).click()
  for (const [name, id] of [['About', 'about'], ['Timeline', 'timeline'], ['Say hello', 'contact']]) {
    await expect(nav.getByRole('link', { name })).toHaveAttribute('href', `/#${id}`)
    await expect(page.locator(`section#${id}`)).toBeAttached()
  }
})

test('the CV link resolves to a PDF', async ({ page, request, isMobile }) => {
  test.skip(isMobile, 'viewport-independent, so one project is enough')
  await page.goto('/')
  const href = await page.getByRole('link', { name: /CV/ }).first().getAttribute('href')
  expect(href).toBe('/cv/robert-whalen-cv.pdf')
  const response = await request.get(href!)
  expect(response.status()).toBe(200)
  expect(response.headers()['content-type']).toContain('application/pdf')
})

test('the structured data parses and names the Person', async ({ page, isMobile }) => {
  test.skip(isMobile, 'viewport-independent, so one project is enough')
  await page.goto('/')
  const json = await page.locator('script[type="application/ld+json"]').textContent()
  const graph = JSON.parse(json!)['@graph'] as { '@type': string; name?: string }[]
  expect(graph.find((node) => node['@type'] === 'Person')?.name).toBe('Robert Whalen')
})

test('the unknown route is a 404 with a way home and no canonical link', async ({ page, isMobile }) => {
  test.skip(isMobile, 'viewport-independent, so one project is enough')
  const response = await page.goto(MISSING_PATH)
  expect(response?.status()).toBe(404)
  await expect(page.getByRole('heading', { level: 1, name: 'Page not found' })).toBeVisible()
  await expect(page.getByRole('link', { name: 'Back to the postcard' })).toHaveAttribute('href', '/')
  await expect(page.locator('link[rel="canonical"]')).toHaveCount(0)
})
