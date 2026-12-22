import { afterEach, describe, it, expect, vi } from 'vitest'
import pkg from '../../../package.json'
import { getBuildInfo } from './build-info'

afterEach(() => vi.useRealTimers())

describe('getBuildInfo', () => {
  it('reports the package version', () => {
    expect(getBuildInfo().version).toBe(pkg.version)
  })

  it('shortens the Vercel commit SHA to seven characters', () => {
    vi.stubEnv('VERCEL_GIT_COMMIT_SHA', '0123456789abcdef')
    expect(getBuildInfo().commit).toBe('0123456')
  })

  it('falls back to "local" without Vercel git metadata', () => {
    vi.stubEnv('VERCEL_GIT_COMMIT_SHA', '')
    vi.stubEnv('VERCEL_GIT_COMMIT_REF', '')
    expect(getBuildInfo()).toMatchObject({ commit: 'local', branch: 'local' })
  })

  it('reports the branch name', () => {
    vi.stubEnv('VERCEL_GIT_COMMIT_REF', 'release/2.5.0')
    expect(getBuildInfo().branch).toBe('release/2.5.0')
  })

  it('prefers VERCEL_ENV, then NODE_ENV, over "unknown"', () => {
    vi.stubEnv('VERCEL_ENV', 'preview')
    vi.stubEnv('NODE_ENV', 'production')
    expect(getBuildInfo().env).toBe('preview')

    vi.stubEnv('VERCEL_ENV', '')
    expect(getBuildInfo().env).toBe('production')

    vi.stubEnv('NODE_ENV', '')
    expect(getBuildInfo().env).toBe('unknown')
  })

  it('stamps the build time as an ISO string', () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-12-22T09:30:00Z'))
    expect(getBuildInfo().builtAt).toBe('2026-12-22T09:30:00.000Z')
  })
})
