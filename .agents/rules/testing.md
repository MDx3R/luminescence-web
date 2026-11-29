---
trigger: glob
globs: **/src/**/*.test.ts, **/src/**/*.test.tsx, **/tests/**/*.spec.ts, **/vitest.config.mts, **/playwright.config.ts
description: Evidence contract — what Vitest closes, what Playwright closes, and the rules for both suites
---

# Testing

Two suites, one split. Vitest closes module behaviour; Playwright closes the
page — artboard match, keyboard scenario, accessibility. Neither substitutes
for the other, and neither substitutes for the pixel check in
`visual-regression.md`.

## Vitest — `src/**/*.test.ts`

- A module whose behaviour branches ships with a test. The file sits beside
  the module. Environment is `node`.
- A test fixes the public contract: what a function returns, which state the
  store enters, which value parsing rejects. Private functions, call order and
  implementation shape MUST NOT be asserted.
- One test, one behaviour; the name states the result. Arrange, act, assert
  with exact matchers: `toBe`, `toEqual`, `toMatchObject`.
- Empty input, boundary and invalid value get their own tests when their
  contract differs.
- Time, randomness and network are replaced at the module boundary:
  `vi.useFakeTimers`, a fixed seed, a substituted client. The module itself is
  never mocked. State is created per test; tests MUST NOT depend on order.
  A snapshot MUST NOT stand in for an expectation.
- A failure is fixed in the product or in the expectation that described the
  wrong contract. `it.skip`, `it.only`, a raised timeout and a weakened
  assertion MUST NOT be committed.
- Commands: `pnpm test`; one file —
  `pnpm exec vitest run src/path/file.test.ts`.

## Playwright — `tests/**/*.spec.ts`

A finished page has its spec in `tests/<page>.spec.ts` covering:

1. **Artboard pixel-perfect match.** Live page at 1440×900 compared directly
   against the committed reference PNG in `tests/artboards/<Screen>.png`
   (copied from `shots/artboards/<Screen>.png` in
   `MDx3R/luminescence-design`) with `maxDiffPixelRatio: 0.005` (0.5%) in
   `playwright.config.ts`.
2. **Scenario.** A separate `test()` per artboard action: open and close,
   switch state, submit and see the answer. An action the artboard does not
   have MUST NOT appear in a spec.
3. **Accessibility.** `new AxeBuilder({ page }).analyze()` fails on `critical`
   and `serious`.

Config rules:

- The comparison frame is the artboard size. A viewport the design does not
  have MUST NOT be added to `playwright.config.ts`.
- Animations are disabled; motion is `reduce`.
- Live data — avatar, time, chart — is covered by `mask` or a fixed mock.
- `webServer` starts `pnpm dev` when no server is running.
- Drag, hover and typed input MUST use `getByRole`/`getByLabel` locators; a
  CSS selector or a positional locator with no accessible name MUST NOT
  replace a role.

Commands and fixes:

- `make playwright` (runs `pnpm exec playwright test` inside
  `mcr.microsoft.com/playwright:v1.65.1-noble`); one page —
  `pnpm exec playwright test <page>.spec.ts`.
- `make visual` runs component VRT inside
  `mcr.microsoft.com/playwright:v1.65.1-noble`.
- `make ds-sync` (`pnpm run ds:sync`) syncs DS-owned baselines from
  `design-system.version` `<sha>`.
- A failed frame is read from the diff crop. A missing element and a timeout
  are a broken scenario: fix the cause, never raise the timeout.
- `--update-snapshots` runs only inside
  `mcr.microsoft.com/playwright:v1.65.1-noble` after a human confirms, and only
  for the regression of a page that already matched. A baseline is never
  refreshed to turn a test green.

## CI, protected zones & merge gate

- CI `verify` runs unit tests, `make visual`, `make playwright`, and a
  byte-for-byte SHA parity check of DS-owned baselines against
  `luminescence-design@<sha>` (from `design-system.version`).
- **Protected zones:** PRs outside `design-system.version` bumps MUST NOT
  alter `design-system.version`, DS-owned baselines, VRT/Playwright thresholds,
  or `.github/workflows/ci.yml`.
- **Mandatory independent review:** every branch MUST be verified by an
  independent reviewer subagent before merging.

## Choosing the suite

| Change                                             | Suite                  |
| -------------------------------------------------- | ---------------------- |
| Pure function, store transition, parser, formatter | Vitest                 |
| Page markup, keyboard path, accessibility          | Playwright page spec   |
| Shared component with shots in the system          | `visual-regression.md` |

A pixel diff against an artboard MUST NOT be written as a Vitest test; a
module contract MUST NOT be written as a Playwright scenario.
