// Server-only: import this from server code (the root layout) only.
import pkg from '../../../package.json'

export type BuildInfoData = {
  version: string
  commit: string
  branch: string
  env: string
  builtAt: string
}

// Non-secret build metadata, evaluated at build time because the root layout is static.
export function getBuildInfo(): BuildInfoData {
  return {
    version: pkg.version,
    commit: process.env.VERCEL_GIT_COMMIT_SHA?.slice(0, 7) || 'local',
    branch: process.env.VERCEL_GIT_COMMIT_REF || 'local',
    env: process.env.VERCEL_ENV || process.env.NODE_ENV || 'unknown',
    builtAt: new Date().toISOString(),
  }
}
