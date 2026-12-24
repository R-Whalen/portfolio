# CLAUDE.md

Personal portfolio site for Robert Whalen. Rebuilt from scratch in v2.0.0 as a Next.js App Router app styled with SCSS modules and deployed on Vercel. Content and design system are being built fresh. Nothing is carried over from the pre-2.0 site.

## Production awareness

- `master` is production. Anything merged there ships via Vercel. Work on a branch (`feature/*`, `bugfix/*`, `release/*`) and merge through a GitHub PR.
- Never commit secrets. `.env` is gitignored; real values live in Vercel project env vars.
- All copy is public text about a real person. Don't invent employers, dates, projects, stats or testimonials. Use a visible `{{OWNER: …}}` placeholder instead.
- Don't publish personal contact details (phone number, home address) on the site unless explicitly asked.
- Before you call a change done, run `npm run lint`, `npm run typecheck`, `npm test` and `npm run build`. CI (`.github/workflows/ci.yml`) runs the same gate on every PR.

## Commands

```bash
npm run dev     # local dev server (http://localhost:3000)
npm run build   # production build — run before finishing any change
npm run start   # serve the production build
npm run lint    # ESLint (flat config, eslint-config-next)
npm run typecheck       # tsc --noEmit, test files included
npm test                # Vitest unit tests (jsdom), co-located *.test.ts(x)
npm run test:watch      # Vitest in watch mode
npm run test:coverage   # unit tests with v8 coverage (text, html, lcov in coverage/)
npm run test:scene      # scene builder unittest: regenerated plates must match the committed ones
python -I scripts/scene/build_scene.py   # regenerate the postcard scene plates (src/features/postcard/components/Scene/plates)
```

## Stack

- Next.js 16 App Router, React 19, TypeScript (strict). Path alias `@/*` → `src/*`.
- SCSS Modules (`sass`). No Tailwind.
- Fonts from `next/font/google`, exposed as CSS vars (`--font-body`, `--font-display`).
- Vercel Analytics and Speed Insights (cookieless, so no consent banner is needed yet).

## Structure

```
src/
  app/                 ROUTING ONLY: layout, pages, metadata files, route handlers. Thin.
  features/<name>/     One folder per capability: components/<Name>/<Name>.tsx + .module.scss,
                       hooks/, lib/, types.ts, index.ts (public client-safe API), server.ts if needed
  shared/
    components/layout/ SiteHeader, SiteFooter, SkipLink
    components/ui/     Placeholder, TextLink, SectionHeading ...
    components/BuildInfo/
    lib/               Helpers (build-info.ts)
    hooks/
  config/site.ts       Name, URL, email, social links, nav items, CV path
  data/                Content as typed TS modules
  styles/              Sass loadPaths root
    _index.scss        Single entry for modules: @use 'index' as *; (forwards abstracts, no CSS)
    abstracts/         _tokens (SCSS aliases of CSS vars), _breakpoints, _mixins; emit no CSS
    base/              _root (token CSS vars, dark + light), _reset, _utilities
    globals.scss       The only global stylesheet, imported once in app/layout.tsx
public/                Static assets
release-notes/         One file per version
scripts/               validate-release.mjs
design/                Untracked, gitignored proof-of-concepts. Never stage.
```

Project map:

```
Router:      App Router in src/app
Aliases:     @/* -> src/*
Layers:      app -> features -> shared (enforced by ESLint no-restricted-imports); config and data usable by all
Features:    import via @/features/<name> (or @/features/<name>/server), never deep paths
Naming:      PascalCase components, camelCase hooks/utils, kebab-case routes and feature folders
Exports:     named; default only where Next requires (page, layout, route files)
```

## Code style

- One folder per component holding `Component.tsx` and `Component.module.scss`.
- SCSS modules start with `@use 'index' as *;` (`src/styles` is a Sass `loadPaths` entry in `next.config.mjs`; the `@/` alias doesn't work for Sass under Turbopack). Use the alias tokens (`$color-*`, `$space-*`, `$text-*`, `$radius-*`, `$duration-*`, `$ease-*`, `$z-*`) and breakpoint mixins (`bp`, `bp-max`, `bp-between`) instead of hard-coded values. Token values live once, as CSS custom properties in `styles/base/_root.scss`.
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
