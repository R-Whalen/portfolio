import { render } from '@testing-library/react'
import { beforeEach, expect, it, vi } from 'vitest'

const info = { version: '2.5.0', commit: 'abc1234', branch: 'main', env: 'production', builtAt: '2026-01-01T00:00:00.000Z' }

beforeEach(() => {
  vi.spyOn(console, 'info').mockImplementation(() => {})
})

it('logs the build once, however often it renders', async () => {
  // `logged` is module state, so the test needs a fresh module.
  vi.resetModules()
  const { BuildInfo } = await import('./BuildInfo')
  const { rerender, unmount } = render(<BuildInfo {...info} />)
  rerender(<BuildInfo {...info} version="2.5.1" />)
  unmount()
  render(<BuildInfo {...info} />)

  expect(console.info).toHaveBeenCalledTimes(1)
  expect(vi.mocked(console.info).mock.calls[0][0]).toContain('v2.5.0')
  expect(vi.mocked(console.info).mock.calls[0][0]).toContain('abc1234 (main)')
})
