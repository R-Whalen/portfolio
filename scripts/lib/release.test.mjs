import { execFileSync, spawnSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { afterAll, describe, expect, it } from 'vitest'
import { compareVersions, validateRelease } from './release.mjs'

const note = (tag, sections = ['Summary', 'Added', 'Changed', 'Fixed', 'Impact']) =>
  [`# Release ${tag}`, ...sections.map((s) => `\n## ${s}\n`)].join('\n')

const lockFor = (version) => ({ version, packages: { '': { version } } })

const valid = { pkg: { version: '2.5.0' }, lock: lockFor('2.5.0'), notes: note('v2.5.0'), tags: [] }

describe('validateRelease', () => {
  it('accepts consistent metadata and returns the version and tag', () => {
    expect(validateRelease(valid)).toEqual({ errors: [], version: '2.5.0', tag: 'v2.5.0' })
  })

  it('accepts multi-digit version parts', () => {
    const version = '10.20.30'
    const { errors } = validateRelease({ pkg: { version }, lock: lockFor(version), notes: note('v10.20.30'), tags: [] })
    expect(errors).toEqual([])
  })

  it('needs only the package, so a missing note is the one thing reported', () => {
    expect(validateRelease({ pkg: { version: '2.5.0' } }).errors).toEqual([
      'Missing release note release-notes/v2.5.0.md. Create it to match package.json version 2.5.0.',
    ])
  })

  it('treats an absent lockfile as fine', () => {
    expect(validateRelease({ ...valid, lock: null }).errors).toEqual([])
  })

  it.each([
    ['not three parts', '2.5'],
    ['a v prefix', 'v2.5.0'],
    ['a leading zero', '02.5.0'],
    ['a pre-release suffix', '2.5.0-beta'],
    ['a non-string', 250],
    ['an array that reads as SemVer', ['2.5.0']],
  ])('rejects a version with %s and stops before other checks', (_label, version) => {
    const { errors } = validateRelease({ ...valid, pkg: { version }, notes: null, tags: ['x'] })
    expect(errors).toEqual([`package.json version "${version}" is not valid SemVer (MAJOR.MINOR.PATCH).`])
  })

  it.each([
    ['top-level version', { version: '2.4.0', packages: { '': { version: '2.5.0' } } }],
    ['root package version', { version: '2.5.0', packages: { '': { version: '2.4.0' } } }],
    ['root package entry', { version: '2.5.0', packages: {} }],
    ['packages section', { version: '2.5.0' }],
  ])('reports a lockfile mismatch in the %s', (_label, lock) => {
    const { errors } = validateRelease({ ...valid, lock })
    expect(errors).toEqual([expect.stringContaining('package-lock.json version does not match package.json (2.5.0)')])
  })

  it('reports a missing release note', () => {
    const { errors } = validateRelease({ ...valid, notes: null })
    expect(errors).toEqual(['Missing release note release-notes/v2.5.0.md. Create it to match package.json version 2.5.0.'])
  })

  it.each([
    ['the wrong version', '# Release v2.4.0\n'],
    ['no "Release" word', '# v2.5.0\n'],
    ['a version that only matches as a regex wildcard', '# Release v2x5x0\n'],
  ])('rejects a note heading with %s', (_label, heading) => {
    const body = ['Summary', 'Added', 'Changed', 'Fixed', 'Impact'].map((s) => `## ${s}\n`).join('\n')
    const { errors } = validateRelease({ ...valid, notes: `${heading}\n${body}` })
    expect(errors).toEqual(['release-notes/v2.5.0.md must contain the heading "# Release v2.5.0".'])
  })

  it.each(['Summary', 'Added', 'Changed', 'Fixed', 'Impact'])('requires the "%s" section', (missing) => {
    const sections = ['Summary', 'Added', 'Changed', 'Fixed', 'Impact'].filter((s) => s !== missing)
    const { errors } = validateRelease({ ...valid, notes: note('v2.5.0', sections) })
    expect(errors).toEqual([`release-notes/v2.5.0.md is missing the "## ${missing}" section.`])
  })

  it('does not count a section mentioned mid-line or as a deeper heading', () => {
    const notes = '# Release v2.5.0\n\n### Summary\n\nsee ## Added\n\n## Changed\n## Fixed\n## Impact\n'
    const { errors } = validateRelease({ ...valid, notes })
    expect(errors).toEqual([
      'release-notes/v2.5.0.md is missing the "## Summary" section.',
      'release-notes/v2.5.0.md is missing the "## Added" section.',
    ])
  })

  it('reports a duplicate tag', () => {
    const { errors } = validateRelease({ ...valid, tags: ['v2.5.0'] })
    expect(errors).toEqual(['Duplicate version: tag v2.5.0 already exists. Bump the version in package.json.'])
  })

  it('collects every problem in one pass', () => {
    const { errors } = validateRelease({ pkg: { version: '2.5.0' }, lock: lockFor('1.0.0'), notes: null, tags: ['v2.5.0'] })
    expect(errors).toHaveLength(3)
  })
})

describe('validateRelease against a base ref', () => {
  const withBase = (version, baseVersion, changedFiles) =>
    validateRelease({
      ...valid,
      pkg: { version },
      lock: lockFor(version),
      notes: note(`v${version}`),
      base: { ref: 'origin/master', version: baseVersion, changedFiles },
    }).errors

  it('requires a bump when application files changed', () => {
    expect(withBase('2.5.0', '2.5.0', ['src/app/page.tsx'])).toEqual([
      'Application files changed but version 2.5.0 is not greater than origin/master (2.5.0).',
    ])
  })

  it('rejects a lower version than the base', () => {
    expect(withBase('2.4.9', '2.5.0', ['package.json'])).toHaveLength(1)
  })

  it('passes when the version is bumped', () => {
    expect(withBase('2.5.1', '2.5.0', ['src/app/page.tsx'])).toEqual([])
  })

  it.each([
    'release-notes/v2.5.0.md',
    '.github/workflows/ci.yml',
    'tickets/TEST-1.md',
    'scripts/validate-release.mjs',
    'README.md',
    'docs/GUIDE.MD',
  ])('does not require a bump for the non-functional file %s', (file) => {
    expect(withBase('2.5.0', '2.5.0', [file])).toEqual([])
  })

  it.each([
    'src/release-notes/loader.ts',
    'src/.github/config.ts',
    'src/tickets/form.tsx',
    'src/scripts/run.ts',
    'src/content/post.mdx',
  ])('requires a bump for %s, which only looks non-functional', (file) => {
    expect(withBase('2.5.0', '2.5.0', [file])).toHaveLength(1)
  })

  it('requires a bump when any one changed file is functional', () => {
    expect(withBase('2.5.0', '2.5.0', ['README.md', 'src/config/site.ts'])).toHaveLength(1)
  })

  it('does not require a bump when nothing changed', () => {
    expect(withBase('2.5.0', '2.5.0', [])).toEqual([])
  })

  it('ignores a base version that is not SemVer', () => {
    expect(withBase('2.5.0', 'not-a-version', ['src/app/page.tsx'])).toEqual([])
  })
})

describe('compareVersions', () => {
  it.each([
    ['2.10.0', '2.9.0', 1],
    ['2.5.1', '2.5.0', 1],
    ['3.0.0', '2.99.99', 1],
    ['2.5.0', '2.5.0', 0],
    ['1.9.9', '2.0.0', -1],
    ['2.5.0', '2.5.1', -1],
    ['2.4.9', '2.5.0', -1],
  ])('compares %s with %s numerically, not lexically', (a, b, sign) => {
    expect(Math.sign(compareVersions(a, b))).toBe(sign)
  })
})

describe('validate-release CLI', () => {
  const cli = resolve(import.meta.dirname, '..', 'validate-release.mjs')
  const dir = mkdtempSync(join(tmpdir(), 'validate-release-'))
  const git = (...args) => execFileSync('git', args, { cwd: dir, stdio: 'ignore' })
  const run = () => spawnSync(process.execPath, [cli], { cwd: dir, encoding: 'utf8' })

  afterAll(() => rmSync(dir, { recursive: true, force: true }))

  it('prints version and tag on success, then fails with ::error:: lines once the tag exists', () => {
    mkdirSync(join(dir, 'release-notes'))
    writeFileSync(join(dir, 'package.json'), JSON.stringify({ version: '1.2.3' }))
    writeFileSync(join(dir, 'package-lock.json'), JSON.stringify(lockFor('1.2.3')))
    writeFileSync(join(dir, 'release-notes', 'v1.2.3.md'), note('v1.2.3'))
    git('init', '-q')
    git('add', '.')
    git('-c', 'user.name=t', '-c', 'user.email=t@example.com', '-c', 'commit.gpgsign=false', 'commit', '-q', '-m', 'x')

    const ok = run()
    expect(ok.status).toBe(0)
    expect(ok.stdout).toBe('version=1.2.3\ntag=v1.2.3\n')

    git('-c', 'tag.gpgsign=false', 'tag', 'v1.2.3')
    const duplicate = run()
    expect(duplicate.status).toBe(1)
    expect(duplicate.stdout).toBe('')
    expect(duplicate.stderr).toBe('::error::Duplicate version: tag v1.2.3 already exists. Bump the version in package.json.\n')
  })
})
