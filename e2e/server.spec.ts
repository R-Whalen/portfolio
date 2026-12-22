import { test, expect } from './fixtures'

test.describe('server responses', () => {
  test.skip(({ isMobile }) => isMobile, 'viewport-independent, so one project is enough')

  test('home carries the configured security headers', async ({ request }) => {
    const headers = (await request.get('/')).headers()
    expect(headers['content-security-policy-report-only']).toContain("frame-ancestors 'none'")
    expect(headers['x-frame-options']).toBe('DENY')
    expect(headers['x-content-type-options']).toBe('nosniff')
    expect(headers['referrer-policy']).toBe('strict-origin-when-cross-origin')
    expect(headers['permissions-policy']).toBe('camera=(), microphone=(), geolocation=()')
  })

  test('robots.txt points at the sitemap and the sitemap lists the www URL', async ({ request }) => {
    const robots = await request.get('/robots.txt')
    expect(robots.status()).toBe(200)
    expect(await robots.text()).toContain('Sitemap: https://www.robert-whalen.dev/sitemap.xml')

    const sitemap = await request.get('/sitemap.xml')
    expect(sitemap.status()).toBe(200)
    expect(await sitemap.text()).toContain('<loc>https://www.robert-whalen.dev</loc>')
  })

  for (const [path, type] of [
    ['/opengraph-image.png', 'image/png'],
    ['/icon.svg', 'image/svg+xml'],
    ['/apple-icon.png', 'image/png'],
    ['/favicon.ico', 'image/'],
  ]) {
    test(`${path} responds with an image`, async ({ request }) => {
      const response = await request.get(path)
      expect(response.status()).toBe(200)
      expect(response.headers()['content-type']).toContain(type)
    })
  }
})
