# Portfolio

The source of [robert-whalen.dev](https://www.robert-whalen.dev), my portfolio site. The home page opens with a postcard of the Perch Rock lighthouse that you can turn over, followed by a short introduction and a timeline of my work.

Built with Next.js 16 (App Router), React 19, strict TypeScript and SCSS Modules, and deployed on Vercel.

## What to look at

- **The postcard.** The scene is layered SVG with scroll parallax, a tilt that follows the pointer, and turbines, water and a lighthouse beam that move. It pauses when it's off screen and stays still for visitors who prefer reduced motion. Code: [`src/features/postcard`](src/features/postcard).
- **Live performance figures.** The back of the card shows the Core Web Vitals, page weight and request count measured in your own browser, each rated against the published thresholds.
- **A live postscript.** It gives the current time in Liverpool as a phrase and the weather from [Open-Meteo](https://open-meteo.com/). If the weather takes more than three seconds, the page shows the time alone.
- **Light and dark themes.** Your choice is remembered, and your system setting is used until you make one. The page doesn't flash the wrong theme as it loads, and changing theme makes the sun rise or set.
- **Generated artwork.** A Python script, [`scripts/scene/build_scene.py`](scripts/scene/build_scene.py), writes the scene's React components, and a test checks that the committed files match its output.

## Run it

You need Node 26, the version in `.nvmrc`. Other versions are refused when you install.

```bash
git clone https://github.com/R-Whalen/portfolio.git
cd portfolio
npm ci
npm run dev
```

Then open http://localhost:3000. It needs no environment variables.

## How it's organised

```
src/
  app/        Routes, metadata and layout only
  features/   One folder per capability: postcard, profile, theme
  shared/     Components and helpers used by more than one feature
  config/     Site name, links and navigation
  data/       Page content as typed TypeScript
  styles/     Design tokens, mixins and the global stylesheet
e2e/          Playwright tests
scripts/      The scene generator and its test runner
```

Imports only go one way: `app` can use `features`, and `features` can use `shared`. ESLint fails the build if code breaks that rule.

## Testing

| Command | What it covers |
|---|---|
| `npm test` | Logic and components, with Vitest and Testing Library |
| `npm run test:e2e` | A production build in Chromium and WebKit, including accessibility checks with axe |
| `npm run test:scene` | The generated artwork matches its script |
| `npm run test:mutation` | Whether the tests notice deliberately broken code, with Stryker |
| `npm run lint` and `npm run typecheck` | Code style, import rules and types |

Before the first end-to-end run, install the browsers with `npx playwright install chromium webkit`. The reasoning behind the tests is in [`docs/testing.md`](docs/testing.md).

## Releases

Every pull request runs linting, type checks, unit tests, a build and the end-to-end suite. A pull request into `master` also needs a new version, a release note and a clean audit of runtime dependencies. Merging it deploys the site, tags the version and publishes a [GitHub Release](https://github.com/R-Whalen/portfolio/releases).

The release checks and set-up steps come from [github-workflows](https://github.com/R-Whalen/github-workflows), which my other repositories use too.

## Reusing it

The repository has no licence yet, so please ask before reusing the code. The text, CV and artwork are personal to me.
