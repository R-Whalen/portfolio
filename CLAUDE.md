# CLAUDE.md

Personal portfolio site for Robert Whalen. Rebuilt from scratch in v2.0.0 as a Next.js App Router app styled with SCSS modules and deployed on Vercel. Content and design system are being built fresh. Nothing is carried over from the pre-2.0 site.

## Production awareness

- `master` is production. Anything merged there ships via Vercel. Work on a branch (`feature/*`, `bugfix/*`, `release/*`) and merge through a GitHub PR.
- Never commit secrets. `.env` is gitignored; real values live in Vercel project env vars.
- All copy is public text about a real person. Don't invent employers, dates, projects, stats or testimonials. Use a visible `{{OWNER: …}}` placeholder instead.
- Don't publish personal contact details (phone number, home address) on the site unless explicitly asked.
- Run `npm run build` before you call a change done. There is no test suite yet, so a successful production build plus `npm run lint` is the main check.

## Commands

```bash
npm run dev     # local dev server (http://localhost:3000)
npm run build   # production build — run before finishing any change
npm run start   # serve the production build
npm run lint    # ESLint (flat config, eslint-config-next)
```

## Stack

- Next.js 16 App Router, React 19, TypeScript (strict). Path alias `@/*` → `src/*`.
- SCSS Modules (`sass`). No Tailwind.
- Fonts from `next/font/google`, exposed as CSS vars (`--font-body`, `--font-display`).
- Vercel Analytics and Speed Insights (cookieless, so no consent banner is needed yet).

## Structure

```
src/
  app/                 App Router routes (layout.tsx, page.tsx, route folders)
  components/<Name>/<Name>.tsx + <Name>.module.scss
  data/                Content as typed TS modules (create when needed)
  lib/                 Server/shared helpers (build-info.ts)
  styles/              _variables.scss (tokens), _mixins.scss, _index.scss (barrel), globals.scss
public/                Static assets
release-notes/         One file per version
scripts/               validate-release.mjs
```

## Code style

- One folder per component holding `Component.tsx` and `Component.module.scss`.
- SCSS modules start with `@use 'index' as *;` (`src/styles` is a Sass `loadPaths` entry in `next.config.mjs`; the `@/` alias doesn't work for Sass under Turbopack). Use tokens (`$color-*`, `$space-*`, `$text-*`, `$duration-*`) and breakpoint mixins (`bp`, `bp-max`, `bp-between`) instead of hard-coded values.
- Default to Server Components. Add `'use client'` only when a component needs interactivity.
- Use `next/image` for images, with sensible `sizes`.
- British English in user-facing copy.
- Cookies: adding analytics beyond Vercel's, embeds or pixels requires a consent banner first.

## Versioning and release rules

Version lives in `package.json` (SemVer). Tags are `v<version>`.

- Bug fix → PATCH, new feature → MINOR, breaking change → MAJOR.
- When the version changes (and `package-lock.json` to match: `npm install --package-lock-only`), add `release-notes/v<version>.md` with the heading `# Release v<version>` and the sections Summary, Added, Changed, Fixed, Impact.
- Ticket PRs into a `release/*` branch share that release's version; only the release → `master` PR must bump the version over `master`.
- Run `node scripts/validate-release.mjs` (add `--base origin/master` to check the bump) before finishing.
- `.github/workflows/release-validate.yml` validates PRs into `master` and `release/**` and runs `npm audit --omit=dev --audit-level=high`. `release.yml` tags and creates the GitHub Release on push to `master`. Never create tags or Releases by hand. Never use `npm audit fix --force`.

## Bulk work

Use the `orchestrating-ticket-releases` skill. Integration branch `release/<x.y.z>` cut from `master`; one branch and PR per ticket; PR descriptions follow `.github/pull_request_template.md`. The owner merges everything. Ticket and audit planning files stay uncommitted unless told otherwise. Stage explicit paths, never `git add -A`.
