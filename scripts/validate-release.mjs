#!/usr/bin/env node
// Validates release metadata: SemVer version, matching release note, unused tag and,
// optionally, a version increment against a base ref.
//
//   node scripts/validate-release.mjs                    # version, notes, lockfile, duplicate tag
//   node scripts/validate-release.mjs --base origin/master   # also require a bump over base
//
// Prints `version=<x.y.z>` and `tag=v<x.y.z>` on success so workflows can capture them.
import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'

const SEMVER = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/
const SECTIONS = ['Summary', 'Added', 'Changed', 'Fixed', 'Impact']
// Paths that don't change application behaviour, so they don't require a version bump.
const NON_FUNCTIONAL = [/^release-notes\//, /^\.github\//, /^tickets\//, /^scripts\//, /\.md$/i]

const errors = []
const fail = (msg) => errors.push(msg)
const git = (...args) => execFileSync('git', args, { encoding: 'utf8' }).trim()

const baseIdx = process.argv.indexOf('--base')
const baseRef = baseIdx > -1 ? process.argv[baseIdx + 1] : null

const pkg = JSON.parse(readFileSync('package.json', 'utf8'))
const version = pkg.version
const tag = `v${version}`

if (typeof version !== 'string' || !SEMVER.test(version)) {
  fail(`package.json version "${version}" is not valid SemVer (MAJOR.MINOR.PATCH).`)
} else {
  if (existsSync('package-lock.json')) {
    const lock = JSON.parse(readFileSync('package-lock.json', 'utf8'))
    if (lock.version !== version || lock.packages?.['']?.version !== version) {
      fail(`package-lock.json version does not match package.json (${version}). Run: npm install --package-lock-only`)
    }
  }

  const notePath = `release-notes/${tag}.md`
  if (!existsSync(notePath)) {
    fail(`Missing release note ${notePath}. Create it to match package.json version ${version}.`)
  } else {
    const note = readFileSync(notePath, 'utf8')
    if (!new RegExp(`^# Release ${tag.replace(/\./g, '\\.')}\\s*$`, 'm').test(note)) {
      fail(`${notePath} must contain the heading "# Release ${tag}".`)
    }
    for (const s of SECTIONS) {
      if (!new RegExp(`^## ${s}\\s*$`, 'm').test(note)) fail(`${notePath} is missing the "## ${s}" section.`)
    }
  }

  if (git('tag', '--list', tag)) {
    fail(`Duplicate version: tag ${tag} already exists. Bump the version in package.json.`)
  }

  if (baseRef) {
    const baseVersion = JSON.parse(git('show', `${baseRef}:package.json`)).version
    const changed = git('diff', '--name-only', `${baseRef}...HEAD`).split('\n').filter(Boolean)
    const functional = changed.filter((f) => !NON_FUNCTIONAL.some((re) => re.test(f)))
    const cmp = (a, b) => {
      const [x, y] = [a, b].map((v) => v.split('.').map(Number))
      return x[0] - y[0] || x[1] - y[1] || x[2] - y[2]
    }
    if (functional.length && SEMVER.test(baseVersion) && cmp(version, baseVersion) <= 0) {
      fail(`Application files changed but version ${version} is not greater than ${baseRef} (${baseVersion}).`)
    }
  }
}

if (errors.length) {
  for (const e of errors) console.error(`::error::${e}`)
  process.exit(1)
}
console.log(`version=${version}`)
console.log(`tag=${tag}`)
