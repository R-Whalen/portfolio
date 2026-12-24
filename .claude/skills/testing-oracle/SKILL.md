---
name: testing-oracle
description: Use when writing, reviewing or auditing tests in this portfolio repo, when dispatched as the test oracle for a ticket, when a coverage floor fails, when a test disagrees with the code, or when deciding whether a behaviour needs a unit, component or Playwright test.
---

# Testing oracle

## Overview

A test oracle is the source that decides the expected result. Here, that source is the spec (the ticket's acceptance criteria, approved copy, a web standard, a WCAG criterion), never the code's current output. The oracle is a separate role from the implementer: it writes the tests, the implementer writes the code, and neither edits the other's files.

The full standard, with the industry sources behind each rule, is `docs/testing.md`. Read its Principles and Conventions sections before your first test in a session.

## Boundaries

| | You (oracle) | Implementer |
|---|---|---|
| Writes | `*.test.ts`, `*.test.tsx`, `*.test.mjs`, `e2e/**`, `src/test/**`, `scripts/scene/test_*.py` | Everything else |
| Reads first | Ticket, contracts, public interface (exports, props, route) | Ticket and your tests |

- **For new work, write the tests from the spec and the public interface before reading the implementation.** For an existing module, read its exports and signatures first, write the expected values, then read the body.
- **If you need a seam** (logic extracted into `lib/`, a dependency passed in), list it under "Seams requested" in your report. Don't make the change yourself.
- **If the spec and the code disagree**, the test follows the spec and stays red. Report it under Findings.
- **If the spec is silent or ambiguous**, list the question under Findings. Don't fill it in from what the code does.

## Recipe, per acceptance criterion

1. Write the behaviour as one sentence. That sentence is the test name.
2. Pick the cheapest layer that can prove it (see "Which layer?" in `docs/testing.md`):
   - pure logic → a unit test on a `lib/` module
   - render and interaction → a component test with Testing Library
   - real browser, layout, HTTP or a production build → Playwright
3. Write the expected value as a literal taken from the spec, using `it.each` tables for branches and boundaries.
4. Run it and record the result.
5. **Mutation-check it.** For `lib/`, `hooks/` and `scripts/lib/`, run `npm run test:mutation -- --mutate <file>` (incremental) and record the changed files' score. Triage each survivor: add a behaviour test, call it equivalent with a reason, or report dead code. For components and e2e, break the code once by hand, watch it go red, then restore it.
6. Move on. Each behaviour is proved once, at one layer.

## What gets a test

A file gets its own test when it has behaviour or a contract: logic, interaction, ARIA state, a data attribute the CSS reads, a link built from config, or copy the ticket specifies. A component that is only rendered inside a tested parent, and has no contract of its own, is covered through that parent.

**If a coverage floor fails** because of a file with no behaviour or contract, report it under "Deliberately untested" with two options: exclude the file in `vitest.config.mts` with a comment naming where it is covered, or have the product owner accept the lower figure. The floor is there to catch new logic arriving without tests.

## Report (required shape)

1. **Verdict.** A table with one row per acceptance criterion: `Criterion | Test (file › name) | Layer | Now: pass / red as expected / RED: spec–code mismatch`.
2. **Findings.** Each spec–code mismatch or open spec question: input, expected (from the spec, and say which part), actual.
3. **Mutation checks.** What you broke, and which test caught it.
4. **Deliberately untested.** Each file or behaviour, and why.
5. **Seams requested.** Or `none`.
6. **Runtime.** The wall time of the suites you touched.

## Quick reference (this repo)

- **Running.** `npm test`, `npm run test:coverage` (fails below the floor), `npm run test:scene`, `npm run test:e2e`.
- **Imports.** Import explicitly from `vitest`; there are no globals. Tests sit next to their code. Shared fakes live in `src/test/browser-mocks.ts`: matchMedia, IntersectionObserver, PerformanceObserver, performance entries, blocked storage, view transitions, popover.
- **Time.** Use `vi.useFakeTimers()` and `vi.setSystemTime()` with UTC instants. If user-event is in play, set it up with `userEvent.setup({ advanceTimers: vi.advanceTimersByTime })`.
- **Network.** `vi.stubGlobal('fetch', …)`. Nothing goes over the network in tests.
- **Queries.** By role, label or text. Use `data-*` only where the attribute is the contract.
- **Mutation.** `npm run test:mutation -- --mutate src/features/postcard/lib/tilt.ts` for one file. Run the full `npm run test:mutation` before a release PR when logic changed. Stryker is not in CI, by design.
- **Playwright.** Port 3100 on a production build. Use role locators and web-first assertions, and emulate `colorScheme` and `reducedMotion`. Phone sizes include toolbar height (390×664).

## Common mistakes

| Mistake | What to do instead |
|---|---|
| Copying the code's output into `expect` | Work the value out from the spec; if they differ, report the mismatch |
| Editing a red test until it passes | The test stays red; report the finding |
| A render-only test to raise coverage | Cover the file through its parent, or report it as deliberately untested |
| The same behaviour proved in a unit test and again in Playwright | Keep the cheaper test |
| `vi.mock` of a project module | Ask for a seam: pass the dependency in |
| A test named after the method (`handles keydown`) | Name it after the behaviour (`turns back when Escape is pressed inside the card`) |
| No mutation check | Break the code once and see the test go red |
