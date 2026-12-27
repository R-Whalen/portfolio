import { test as base, expect } from '@playwright/test'

// Vercel's analytics and insights scripts only exist on Vercel, so on localhost they 404 and the browser logs a
// failed load or a MIME-type refusal that names the /_vercel/ URL. That is the only error tolerated.
const VERCEL_URL = /\/_vercel\//

export const MISSING_PATH = '/no-such-page'

export const test = base.extend<{ consoleErrors: string[] }>({
  consoleErrors: [
    async ({ page }, use) => {
      const errors: string[] = []
      page.on('pageerror', (error) => errors.push(error.message))
      page.on('console', (message) => {
        if (message.type() !== 'error') return
        const { url } = message.location()
        if (VERCEL_URL.test(url) || VERCEL_URL.test(message.text())) return
        // The browser logs the 404 document itself as a failed load; that is the point of the 404 tests.
        if (url.endsWith(MISSING_PATH) && /status of 404/.test(message.text())) return
        // WebKit logs this for any report-only policy without a report-to directive. The site sends no reports by design.
        if (/delivered in report-only mode, but does not specify a 'report-to'/.test(message.text())) return
        errors.push(`${message.text()} (${url})`)
      })
      await use(errors)
      expect(errors, 'console errors and uncaught exceptions').toEqual([])
    },
    { auto: true },
  ],
})

export { expect }
