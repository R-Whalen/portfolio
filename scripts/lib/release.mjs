// Pure release-metadata rules. No filesystem or git access: scripts/validate-release.mjs gathers the inputs.

export const SEMVER = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/
export const SECTIONS = ['Summary', 'Added', 'Changed', 'Fixed', 'Impact']
// Paths that don't change application behaviour, so they don't require a version bump.
export const NON_FUNCTIONAL = [/^release-notes\//, /^\.github\//, /^tickets\//, /^scripts\//, /\.md$/i]

export const compareVersions = (a, b) => {
  const [x, y] = [a, b].map((v) => v.split('.').map(Number))
  return x[0] - y[0] || x[1] - y[1] || x[2] - y[2]
}

/**
 * @param {object} input
 * @param {{ version?: unknown }} input.pkg parsed package.json
 * @param {object | null} [input.lock] parsed package-lock.json, or null when absent
 * @param {string | null} [input.notes] release note text, or null when the file is missing
 * @param {string[]} [input.tags] existing git tags matching the version tag
 * @param {{ ref: string, version: string, changedFiles: string[] } | null} [input.base] set when `--base` is used
 * @returns {{ errors: string[], version: unknown, tag: string }}
 */
export function validateRelease({ pkg, lock = null, notes = null, tags = [], base = null }) {
  const errors = []
  const version = pkg.version
  const tag = `v${version}`

  if (typeof version !== 'string' || !SEMVER.test(version)) {
    errors.push(`package.json version "${version}" is not valid SemVer (MAJOR.MINOR.PATCH).`)
    return { errors, version, tag }
  }

  if (lock && (lock.version !== version || lock.packages?.['']?.version !== version)) {
    errors.push(`package-lock.json version does not match package.json (${version}). Run: npm install --package-lock-only`)
  }

  const notePath = `release-notes/${tag}.md`
  if (notes === null) {
    errors.push(`Missing release note ${notePath}. Create it to match package.json version ${version}.`)
  } else {
    if (!new RegExp(`^# Release ${tag.replace(/\./g, '\\.')}\\s*$`, 'm').test(notes)) {
      errors.push(`${notePath} must contain the heading "# Release ${tag}".`)
    }
    for (const s of SECTIONS) {
      if (!new RegExp(`^## ${s}\\s*$`, 'm').test(notes)) errors.push(`${notePath} is missing the "## ${s}" section.`)
    }
  }

  if (tags.length) {
    errors.push(`Duplicate version: tag ${tag} already exists. Bump the version in package.json.`)
  }

  if (base) {
    const functional = base.changedFiles.filter((f) => !NON_FUNCTIONAL.some((re) => re.test(f)))
    if (functional.length && SEMVER.test(base.version) && compareVersions(version, base.version) <= 0) {
      errors.push(`Application files changed but version ${version} is not greater than ${base.ref} (${base.version}).`)
    }
  }

  return { errors, version, tag }
}
