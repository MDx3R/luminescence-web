---
trigger: always_on
description: Industry-standard engineering principles — strict test pyramid isolation, stock tooling without custom runners or node_modules patches, honest component fixtures, single canonical conventions, and YAGNI
---

# Engineering standards

## 1. Strict test pyramid & runner isolation

- **Unit tests (`Vitest`, `pnpm test` → `--project unit`)**: run strictly
  in-process (`node`), complete in seconds, and test pure logic, models,
  parsers, and stores. A unit test MUST NOT launch a browser, start an HTTP
  server, or call `child_process` (`spawn`/`exec`) to invoke another CLI
  runner.
- **Component VRT (`Vitest Browser Mode` + `Portable Stories`, `make visual` → `pnpm run visual:test` → `--project visual`)**:
  executes `src/**/*.visual.test.tsx` using `composeStories` from
  `@storybook/react-vite` in Chromium (`@vitest/browser-playwright`) inside
  `mcr.microsoft.com/playwright:v1.65.1-noble` and compares explicitly against
  `.storybook/baselines/<Name>/<id>.png`.
- **Page E2E & Accessibility (`Playwright`, `make playwright` → `pnpm exec playwright test`)**:
  verifies 1440×900 live pages, keyboard scenarios, and `axe-core` via
  `playwright.config.ts` inside `mcr.microsoft.com/playwright:v1.65.1-noble`.
- Mixing layers breaks fast feedback and hides CI dependencies.

## 2. Stock tooling over custom wrappers and patches

- Use official, documented features of primary tools (`@playwright/test`,
  `Storybook`, `Vite`, `Next.js`, `ESLint`, `Vitest`).
- MUST NOT introduce custom test-runner wrappers, temporary config generators,
  global `afterEach` screenshot hooks, DOM style mutations, or Vite code
  transforms to alter how a test framework behaves.
- MUST NOT patch `dist/` bundles in `node_modules` (`patches/`) or import
  internal package-manager paths (`node_modules/.pnpm/...`) to work around an
  incompatible wrapper; drop the wrapper and use the underlying standard tool
  directly.

## 3. Honest verification (no fake fixtures)

- A story or test MUST mount and exercise the real exported production
  component (`<Button />`), never inline detached HTML/CSS markup
  (`<button className="...">`) merely to make a screenshot or assertion pass.
- Hardcoded subset allowlists (such as `DEFAULT_FILTERS` that silently skip
  most of the suite) MUST NOT be committed. Filtering via `-g` is for local
  iteration only; CI and handoff run the full suite.

## 4. Single canonical convention (no split-brain state)

- Every artifact kind has exactly one directory and one naming contract
  (e.g. `tests/baselines/<category>/<Name>/<id>.png`).
- When a path, naming rule, or tool changes, migrate all existing files and
  delete legacy directories in the same change. Leaving old and new layouts
  side-by-side is a defect.

## 5. YAGNI & zero premature automation

- Do not invent sync daemons, manifests, downloader scripts, or multi-stage
  environment switches when native `git` and standard `Makefile` / CLI targets
  (`make ds-sync`, `make visual`, `make playwright`) solve the task directly.
- Every script in `package.json`, `Makefile`, and `.github/workflows/ci.yml`
  MUST correspond to a real, working command verified on a clean checkout;
  dead ignores and unignored scratch folders MUST NOT break `pnpm lint`.

## 6. Protected zones, CI & merge gate

- **Protected zones:** PRs outside `design-system.version` bumps MUST NOT
  alter `design-system.version`, DS-owned baselines, VRT/Playwright thresholds,
  or `.github/workflows/ci.yml`.
- **CI `verify`:** enforces byte-for-byte SHA parity of DS-owned baselines
  against `luminescence-design@<sha>` alongside lint, typecheck, unit, VRT,
  and Playwright suites.
- **Mandatory independent review:** every branch MUST undergo verification by
  an independent reviewer subagent before merging.
