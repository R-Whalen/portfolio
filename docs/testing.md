# Testing standard

This is how tests are written, reviewed and run in this repository. Every rule below is tied to a published source, listed in [References](#references). `CLAUDE.md` holds the short version; this file holds the reasons.

The owner's brief, which the rules serve: **decent coverage, but quality first. Do more with less, weigh each test's worth against its runtime, and run all of it in CI.**

## Testing profile

What the `spec-driven-testing` plugin needs to know about this repository. Where this file and the plugin differ, this file wins.

| Purpose | Command |
|---|---|
| Unit and component tests | `npm test` |
| Coverage, fails below the floor | `npm run test:coverage` |
| Scene plates | `npm run test:scene` |
| End to end, on a production build | `npm run test:e2e` |
| Mutation, one file | `npm run test:mutation -- --mutate src/features/postcard/lib/tilt.ts` |
| Mutation, full | `npm run test:mutation` |

- **Mutation tool:** Stryker, limited to `lib/`, `hooks/` and `scripts/lib/`. Scope, exclusions and the floor are in `stryker.config.mjs`. The floor is for full runs: one file can fall below it when its only survivors are equivalent, so judge a single-file run by its survivors. Mutate components and Playwright flows by hand.
- **Files the oracle owns:** `*.test.ts`, `*.test.tsx`, `*.test.mjs`, `e2e/**`, `src/test/**` and `scripts/scene/test_*.py`. It edits `vitest.config.mts` and `playwright.config.ts` only when the brief asks.
- **Shared fakes:** `src/test/browser-mocks.ts`.
- **Layers:** see [Layers in this repo](#layers-in-this-repo).
- **What gets its own test:** a file with behaviour or a contract, such as logic, interaction, ARIA state, a data attribute the CSS reads, a link built from config, or copy the ticket specifies. A component with no contract of its own is covered through its parent.
- **When a coverage floor fails** because of a file with no behaviour or contract, the oracle reports it as deliberately untested with two options: exclude it in `vitest.config.mts` with a comment saying where it is covered, or have the product owner accept the lower figure.

## Principles

### 1. Buy the most confidence per second of runtime

A test is worth writing when the confidence it adds is greater than what it costs to run, read and maintain. Kent Beck's *Test Desiderata* [1] describes twelve properties of a good test (isolated, composable, deterministic, fast, writable, readable, behavioural, structure-insensitive, automated, specific, predictive, inspiring) and treats them as trade-offs: give up a property only for a more valuable one. Google sorts tests by size (small, medium, large) because cost and flakiness rise with size [2][3], and Kent C. Dodds' *Testing Trophy* [4] makes the same point for front-end code: put most effort where a test is cheap and still resembles real use.

In this repo:
- Pure logic gets a small unit test. A table (`it.each`) covers its branches in milliseconds.
- Component behaviour gets a component test (Testing Library in jsdom).
- Only what jsdom cannot do goes to Playwright: real layout, popovers, the pre-hydration theme script, real HTTP headers, axe.
- A behaviour is proven once, at the cheapest layer that can prove it. A browser test does not repeat what a unit test already shows.

### 2. Test behaviour through the public interface

Tests call what a caller calls and assert what a caller observes. They do not reach into private state, call internal helpers through the back door, or assert the order of internal calls. Google's guidance is to test behaviours rather than methods, through public APIs, and to prefer asserting state over interactions, so that a refactor that keeps behaviour leaves the tests untouched [5]. Testing Library's principle is "the more your tests resemble the way your software is used, the more confidence they can give you" [6], and Playwright's first best practice is to test user-visible behaviour [7].

In this repo:
- Query by role, label and text (`getByRole('button', { name: /show/i })`), the same way assistive technology finds things. Use `data-*` attributes only when the attribute *is* the contract, for example `data-flipped`, `data-theme` or `data-lit`, which the CSS reads.
- No whole-component snapshots. They fail on every harmless markup change and pass on most real regressions.
- If a test has to change during a behaviour-preserving refactor, the test was coupled to the implementation. Fix the test's approach, not just the assertion.

### 3. The expected result comes from the spec, not from the code (the test oracle)

A *test oracle* is the source that decides the expected result a test compares against [8][9]. In this repo the oracle is the specification: the ticket's acceptance criteria, the documented contract (a function's purpose, the copy the owner approved, a web standard, the WCAG criterion), or a value worked out independently by hand. It is never "whatever the code returns today". A test whose expected value was copied from running the code will happily lock in a bug.

In this repo:
- Expected values are literals written from the spec: `expect(timePhrase(9, 45)).toBe('quarter to ten in the morning')`. Don't recompute the answer with the same logic as the code under test.
- No branching or loops that compute expectations inside a test. Google's guidance is to keep logic out of tests and favour clear, DAMP tests over DRY ones [5].
- When the spec is silent or ambiguous, the oracle asks the product owner. It does not guess from the implementation.

### 4. Every test must be able to fail

A test that cannot fail adds runtime and false confidence. Mutation testing measures this directly: it makes small changes to the code (a flipped comparison, a removed call) and checks that some test fails. Google runs diff-based mutation testing in code review, and engineers rated its findings useful 80% of the time [10]. Coverage cannot do this: it records that a line ran, not that anything checked the result [3].

In this repo:
- For `lib/`, `hooks/` and `scripts/lib/`, run Stryker on the files you changed: `npm run test:mutation -- --mutate <file>` (several files: repeat the flag or comma-separate). It is incremental, so only mutants affected by a change are rerun. Record the score of the changed files in the PR. A survivor means a missing test, an equivalent mutant (no observable difference, say so in the PR) or dead code, and each is worth a look.
- For components and Playwright specs, which Stryker does not mutate, break the code once by hand, watch the test go red, then restore it. Record what you broke in the PR.
- Before a release PR in which logic changed, run the full `npm run test:mutation`. `thresholds.break` in `stryker.config.mjs` makes it fail loudly below the floor. Stryker is not run in CI, by design: a full run takes minutes, one PR rarely changes more than a few modules, and the oracle already runs it on every logic change.

### 5. Coverage is a floor, not a target

Coverage is good at finding untested code and bad at measuring test quality. Brian Marick, quoted by Martin Fowler, warns that a coverage target invites tests written to satisfy the number [11]. Google's published guidance gives 60% as acceptable, 75% as commendable and 90% as exemplary. It also says no single number is right for every project, and that pushing a whole project above 90% is probably not worth it [12].

In this repo:
- `vitest.config.mts` sets thresholds just under what the behaviour tests already reach. CI fails if coverage drops below them, which catches new code that arrives with no tests.
- Don't write tests to raise the number. If an uncovered line matters, test the behaviour it belongs to. If it doesn't matter, leave it.
- Files that only a real browser can exercise are excluded from unit coverage and covered by Playwright. Each exclusion carries a comment saying so.

### 6. Fast, isolated, deterministic

A flaky test teaches people to ignore red builds. Google reports flakiness rising sharply with test size [3], and the *Test Desiderata* list isolated and deterministic as core properties [1].

In this repo:
- No real network. Stub `fetch` with `vi.stubGlobal`. The weather call is never live in tests.
- No real clock. Use `vi.useFakeTimers()` and `vi.setSystemTime()` with fixed UTC instants. The site formats times for Europe/London explicitly, so tests never depend on the machine's timezone.
- No order dependence. The Vitest config restores mocks, globals and env vars after every test, and `src/test/setup.ts` resets the document and storage.
- No arbitrary sleeps in Playwright. Use web-first assertions (`await expect(locator).toHaveAttribute(...)`), which retry until the condition holds [7].
- Time budget: the unit suite stays under about 20 s locally (about 7 s now). Files with no DOM dependency run in a Node project (see `NODE_TESTS` in `vitest.config.mts`) because creating jsdom costs more than most of those tests; anything not listed runs in jsdom. The e2e suite stays under about 3 minutes in CI.

### 7. Use real code; fake only at the process boundary

Google's order of preference is real implementations, then fakes, then stubs and mocks. Heavy mocking produces tests that pass while the real system is broken [13]. Martin Fowler's *Mocks Aren't Stubs* [14] explains the difference between checking state and checking interactions.

In this repo:
- Render real components with their real children and real hooks.
- Fake only what jsdom or the test environment lacks, or what is non-deterministic: `matchMedia`, `IntersectionObserver`, `PerformanceObserver`, popover, view transitions (to prove the code never calls them), `fetch`, timers, `web-vitals`. The shared fakes live in `src/test/browser-mocks.ts` and give the test a handle to drive the browser (fire a media-query change, trigger an intersection).
- `vi.mock` of the project's own modules is a smell. Prefer passing a dependency in, as `structuredDataJson(data)` does.

### 8. One behaviour per test, named for that behaviour

When a test fails, its name should tell you what broke without opening the file. Beck calls this *specific* [1], and Google recommends test names that state the behaviour and the expected outcome [5].

- `it('turns back when Escape is pressed inside the card')`, not `it('handles keydown')`.
- Arrange, act, assert, in that order and visibly separated.
- Repetition between tests is acceptable when it keeps each test readable on its own (DAMP, not DRY) [5]. Shared setup belongs in a small helper, never in a `beforeEach` that hides what the test depends on.

### 9. The person who writes the code doesn't write its tests

Independent testing finds defects the author is blind to, because the author tests what they built rather than what was asked for. The ISTQB Foundation syllabus treats independence of testing as a lever on test effectiveness [8], and having a separate test author is the practical way to keep the oracle (principle 3) independent of the implementation.

In this repo there are two roles. On a solo change the same session can play both, but in sequence, with the tests written from the spec before the implementation is read.

| | Implementer | Test oracle |
|---|---|---|
| Writes | Production code (`src/**` except tests, `scripts/**` except tests) | Test code (`*.test.*`, `e2e/**`, `src/test/**`) |
| Works from | The ticket and the oracle's tests | The ticket, acceptance criteria and public interfaces |
| May not | Edit or delete a test to make it pass | Change production code (except to add a seam it needs, agreed with the implementer) |
| When they disagree | Raises it with the product owner | Raises it with the product owner |

In multi-agent work the oracle is a separate subagent (`spec-driven-testing:test-oracle`, from the `spec-driven-testing` plugin), dispatched before or alongside the implementer. See [Workflow](#workflow).

### 10. If it matters, test it, and test every bug fix first

Google's "Beyoncé Rule": if you liked it, you should have put a test on it [2]. A behaviour with no test can be broken by any refactor, and whoever broke it cannot be blamed. Every bug fix starts with a test that reproduces the bug and fails, and the fix makes it pass.

## Layers in this repo

| Layer | Tool | Where | What it proves | Runs |
|---|---|---|---|---|
| Static | ESLint (flat config), `tsc --noEmit` | whole repo | Layering rules, hooks rules, types | Every PR |
| Unit | Vitest (Node for DOM-free files, otherwise jsdom) | `src/**/lib/*.test.ts`, `scripts/**/*.test.mjs` | Pure logic: phrases, formatting, maths, validators | Every PR |
| Component | Vitest + Testing Library + user-event | `src/**/*.test.tsx` | Interaction, ARIA state, focus, the data attributes the CSS reads | Every PR |
| Tooling | Vitest, Python `unittest` | `scripts/lib/*.test.mjs`, `scripts/scene/test_build_scene.py` | The release validator's rules; generated scene plates match the builder | Every PR |
| End to end | Playwright | `e2e/*.spec.ts` | Real browser on a production build: theme without flash, menu popover, card flip and focus, header lighting, routes, headers, phone viewports | Every PR |
| Accessibility | axe-core in Playwright | `e2e/` | WCAG 2.2 A/AA rules that automation can check, in both themes | Every PR |
| Mutation | Stryker | `lib/`, `hooks/`, `scripts/lib/` | Whether the tests would notice a change in the code | Locally: targeted per change, full before a release PR. Not run in CI |

### Which layer?

1. Can a pure function express it? Extract one into `lib/` and unit test it.
2. Is it about what a component renders or does when used, and can jsdom represent it? Write a component test.
3. Does it need real layout, a real browser API, the real server or HTTP? Write a Playwright test, and keep it to the user flow.
4. None of the above (a visual judgement, motion feel)? It isn't automated. Say so in the PR and check it by hand.

## Workflow

### Feature or change

1. **Spec.** The ticket states acceptance criteria as observable behaviour.
2. **Oracle writes the tests** from the spec and the public interface (the function signature, the component's props, the route), before reading or writing the implementation. New tests fail.
3. **Implementer writes the code** until the tests pass, without editing them. If a test looks wrong, the implementer raises it; the oracle or the product owner decides.
4. **Oracle reviews** the finished change against the checklist below, adds tests for edge cases the implementation revealed, and runs a mutation check on the changed logic.
5. **Gate.** `npm run lint`, `npm run typecheck`, `npm test`, `npm run test:e2e`, `npm run build`, all green locally and in CI.

### Bug fix

1. The oracle writes a test that reproduces the bug and watches it fail.
2. The implementer fixes it. The test goes green and stays.

### Refactor

The tests do not change. If a behaviour-preserving refactor needs a test edit, flag the test as implementation-coupled in the PR and fix how it tests, rather than updating expected values.

## Review checklist (the oracle's)

- [ ] Each test checks one behaviour, and its name states it.
- [ ] Expected values come from the spec or are worked out by hand, not copied from the code's output.
- [ ] Each test goes through the public interface and would survive a behaviour-preserving refactor.
- [ ] Queries are by role, label or text; `data-*` only where the attribute is the contract.
- [ ] Doubles only at the process boundary, using `src/test/browser-mocks.ts` where one exists.
- [ ] No real network, clock or timezone dependence; no sleeps.
- [ ] Every new test was seen failing (mutation-checked) at least once.
- [ ] Each behaviour is tested at the cheapest layer that proves it, and once.
- [ ] No test exists only to raise coverage, and no render-only test of a presentational component.
- [ ] The suite's runtime is still within budget.

## Conventions and recipes

- **Placement.** Tests sit next to the code: `foo.ts` and `foo.test.ts`, `Thing.tsx` and `Thing.test.tsx`. End-to-end specs live in `e2e/`. Shared helpers live in `src/test/`, which app code never imports.
- **Imports.** Import from `vitest` explicitly (`import { describe, it, expect, vi } from 'vitest'`). There are no globals. Tests may import a feature's internals relatively; the layering rule applies to app code.
- **Inline scripts.** The theme and theme-colour scripts are strings run before hydration. Test them by running the string against jsdom: `new Function(themeScript)()`.
- **Env vars.** `vi.stubEnv('VERCEL_ENV', '')` clears a variable. The config un-stubs after each test.
- **Dynamic imports.** `await vi.dynamicImportSettled()` flushes `import('web-vitals')`.
- **Module state.** `vi.resetModules()` and a fresh `await import()` reset module-level flags.
- **Timers and user-event.** `userEvent` hangs under fake timers unless set up with `userEvent.setup({ advanceTimers: vi.advanceTimersByTime })`. Otherwise keep fake timers in blocks that use `fireEvent`.
- **Popover in jsdom.** jsdom has no popover API. Use `mockPopover()` from `src/test/browser-mocks.ts`. Links inside a closed popover need `{ hidden: true }` to be found by role.
- **Visually hidden text.** The accessible name joins the visible and visually hidden parts with no space, so match names with a pattern: `{ name: /^Show ?page figures$/ }`.
- **Animations.** jsdom has no `AnimationEvent`. React listens for `webkitAnimationEnd` there, so fire that.
- **Async server components.** Vitest can't render them. Test their pure parts in `lib/`; Playwright covers the rendered result.
- **Playwright.** The server runs on port 3100 (`next build && next start -p 3100`), so it never collides with a dev server on 3000. Use role locators and web-first assertions, emulate `colorScheme` and `reducedMotion` rather than poking styles, and test phone sizes at real toolbar heights (390×664 as well as 390×844), not just the DevTools presets.
- **WebKit.** Playwright runs Chromium (desktop and phone projects) plus a `webkit` project (iPhone 15 profile at 390×664) that runs only tests tagged `@webkit`. Tag a test that way only when the behaviour is engine-specific and Chromium cannot reproduce it, such as the theme-change animation. First run: `npx playwright install chromium webkit`. Animation tests sample `requestAnimationFrame` inside the page and assert on the frames; they never sleep.
- **Scene plates.** The plates are generated. Never edit them by hand. `npm run test:scene` fails if the committed plates and the builder disagree.

## CI

`.github/workflows/ci.yml` runs on every pull request (stacked ticket PRs included) and on push to `master`:

1. `npm run lint`
2. `npm run typecheck`
3. `npm run test:coverage` (fails below the coverage floor)
4. `npm run test:scene`
5. `npm run build`
6. `npm run test:e2e` (separate job; uploads the Playwright report when it fails)

Stryker is not run on PRs or on a schedule. See principle 4 for how it is used.

## References

1. Kent Beck, "Test Desiderata", 2019. https://medium.com/@kentbeck_7670/test-desiderata-94150638a4b3
2. Titus Winters, Tom Manshreck, Hyrum Wright (eds.), *Software Engineering at Google*, O'Reilly, 2020. Chapter 11, "Testing Overview" (test size and scope, the Beyoncé Rule, flaky tests). https://abseil.io/resources/swe-book/html/ch11.html
3. Google Testing Blog, "Where do our flaky tests come from?", 2017, and *Software Engineering at Google*, chapter 11, on coverage measuring execution, not checking. https://testing.googleblog.com/2017/04/where-do-our-flaky-tests-come-from.html
4. Kent C. Dodds, "The Testing Trophy and Testing Classifications" and "Write tests. Not too many. Mostly integration." https://kentcdodds.com/blog/the-testing-trophy-and-testing-classifications · https://kentcdodds.com/blog/write-tests
5. *Software Engineering at Google*, chapter 12, "Unit Testing" (test via public APIs, test state not interactions, test behaviours not methods, no logic in tests, clear names, DAMP not DRY). https://abseil.io/resources/swe-book/html/ch12.html
6. Testing Library, "Guiding Principles". https://testing-library.com/docs/guiding-principles/
7. Playwright, "Best Practices" (test user-visible behaviour, isolation, locators, web-first assertions). https://playwright.dev/docs/best-practices
8. ISTQB, *Certified Tester Foundation Level Syllabus v4.0.1*, 2024: §1.3 testing principles, §1.5.3 independence of testing; ISTQB Glossary, "test oracle". https://www.istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf
9. E. T. Barr, M. Harman, P. McMinn, M. Shahbaz, S. Yoo, "The Oracle Problem in Software Testing: A Survey", *IEEE Transactions on Software Engineering* 41(5), 2015. https://discovery-pp.ucl.ac.uk/id/eprint/1471263
10. G. Petrović, M. Ivanković, "State of Mutation Testing at Google", ICSE-SEIP 2018. https://research.google/pubs/state-of-mutation-testing-at-google/
11. Martin Fowler, "Test Coverage", 2012 (quoting Brian Marick). https://martinfowler.com/bliki/TestCoverage.html
12. C. Arguelles, M. Ivanković, A. Bender, "Code Coverage Best Practices", Google Testing Blog, 2020. https://testing.googleblog.com/2020/08/code-coverage-best-practices.html
13. *Software Engineering at Google*, chapter 13, "Test Doubles" (prefer real implementations, then fakes; overuse of mocking). https://abseil.io/resources/swe-book/html/ch13.html
14. Martin Fowler, "Mocks Aren't Stubs". https://martinfowler.com/articles/mocksArentStubs.html
15. Ham Vocke, "The Practical Test Pyramid", martinfowler.com, 2018. https://martinfowler.com/articles/practical-test-pyramid.html
