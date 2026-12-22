#!/usr/bin/env node
// Validates release metadata: SemVer version, matching release note, unused tag and,
// optionally, a version increment against a base ref. The rules live in scripts/lib/release.mjs.
//
//   node scripts/validate-release.mjs                    # version, notes, lockfile, duplicate tag
//   node scripts/validate-release.mjs --base origin/master   # also require a bump over base
//
// Prints `version=<x.y.z>` and `tag=v<x.y.z>` on success so workflows can capture them.
import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
import { SEMVER, validateRelease } from './lib/release.mjs'

const git = (...args) => execFileSync('git', args, { encoding: 'utf8' }).trim()
const readJson = (path) => JSON.parse(readFileSync(path, 'utf8'))

const baseIdx = process.argv.indexOf('--base')
const baseRef = baseIdx > -1 ? process.argv[baseIdx + 1] : null

const pkg = readJson('package.json')
const tag = `v${pkg.version}`
const valid = typeof pkg.version === 'string' && SEMVER.test(pkg.version)

// Inputs that need the version to be valid are only gathered once it is.
const notePath = `release-notes/${tag}.md`
const { errors } = validateRelease({
  pkg,
  lock: valid && existsSync('package-lock.json') ? readJson('package-lock.json') : null,
  notes: valid && existsSync(notePath) ? readFileSync(notePath, 'utf8') : null,
  tags: valid ? git('tag', '--list', tag).split('\n').filter(Boolean) : [],
  base:
    valid && baseRef
      ? {
          ref: baseRef,
          version: JSON.parse(git('show', `${baseRef}:package.json`)).version,
          changedFiles: git('diff', '--name-only', `${baseRef}...HEAD`).split('\n').filter(Boolean),
        }
      : null,
})

if (errors.length) {
  for (const e of errors) console.error(`::error::${e}`)
  process.exit(1)
}
console.log(`version=${pkg.version}`)
console.log(`tag=${tag}`)
