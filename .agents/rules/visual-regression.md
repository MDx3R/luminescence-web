---
trigger: glob
globs: **/src/components/**/*.tsx, **/src/features/**/components/**/*.tsx, **/src/**/*.stories.tsx, **/src/**/*.visual.test.tsx, **/.storybook/**, **/vitest.config.mts
description: Design-shot verification for shared components — system PNG in .storybook/baselines is the truth, verified via Storybook Portable Stories and Vitest Browser Mode
---

# Visual regression

A component shared by several screens closes Storybook and a design-shot
check. A component of a single screen without a folder in `shots/components`
gets no design-VRT test: its frame is captured by Playwright on the 1440×900
page (see `testing.md`).

The system lives in
[MDx3R/luminescence-design](https://github.com/MDx3R/luminescence-design).
For a component with `shots/components/<Name>/`, the truth is the system PNG —
not a browser snapshot, not a look-alike frame, not a file of matching width
and height.

There is no sync script, manifest, `storybook-static` build step, custom
wrapper CLI, global `afterEach` screenshot hook, or `node_modules` patch.
Visual regression uses Storybook's official **Portable Stories**
(`composeStories` + `setProjectAnnotations`) with **Vitest Browser Mode**
(`@vitest/browser-playwright`, project `visual` in `vitest.config.mts`).

## Workflow (order is mandatory)

1. Fetch the design repository via native `git` and read the component source —
   the markup in `design-system/project/components/<Name>/preview.html`, its
   styles, and the tokens it uses. Build or update our React component from it;
   a PNG is never a source of markup.
2. Copy the system PNG(s) from `shots/components/<Name>/<id>.png` in the
   design repository into `.storybook/baselines/<Name>/<id>.png` with the
   exact expected name.
3. Create or update the story (`*.stories.tsx`) rendering our real React
   component (never inline raw HTML `<button className="...">` to fake a shot)
   with `title: "components/<Name>"`.
4. Create or update the companion `<component>.visual.test.tsx` next to the
   story using `composeStories(stories)`, `await Story.run()`, and an explicit
   assertion `await expect(page.getByTestId("vrt-stage")).toMatchScreenshot("<Name>/<id>")`
   (without `.png`, or a specific portal locator for overlays).
5. Run `pnpm run visual:test` (or targeted
   `pnpm exec vitest run --project visual src/path/<file>.visual.test.tsx`) to
   compare against `.storybook/baselines/` (`threshold: 0`,
   `allowedMismatchedPixels: 0`). The test is the gate; it decides whether the
   frame matches.
6. A red diff is diagnosed in the source, not by staring at the picture: put the
   system HTML and CSS next to our component and its styles and name the
   declaration that differs — a value, a token, a property, a nesting. Fix that
   declaration, then run the test again. Repeat until the diff is empty.
7. Derived states (beyond the system): for product states that have no PNG in
   `shots/components/<Name>/`, add their stories and tests and record their
   baselines with `pnpm run visual:update` after a human confirms the rendered
   frame.

Steps 5–6 repeat for every system state of the component. Source reading is
the diagnosis that makes a fix purposeful; it never replaces the test.

## Story & test contract

- `title` is `components/<Name>` (or `features/<Name>` for feature-level
  pieces). The `components/ui/...` path, nested feature subpaths, browser/OS
  suffixes (`*-chromium`), and Cyrillic in `title` or file names MUST NOT
  appear.
- Baseline matching is always **explicit** in `*.visual.test.tsx`:
  `toMatchScreenshot("<Name>/<id>")` maps directly to
  `.storybook/baselines/<Name>/<id>.png`. Never infer baseline paths from
  story filenames.
- Every story MUST render the actual exported React component, never detached
  HTML markup.
- For hover/focus states in `*.visual.test.tsx`, prefer real CDP interactions
  (`userEvent.hover(...)`, `userEvent.tab()`) from `vitest/browser`.
- `Icon` covers only the frames present in `shots/components/Icon` (or
  explicitly verified baselines), never the full matrix of all signs.

## Capture & Storybook

- `.storybook/preview.tsx` and `.storybook/storybook.css` provide the design
  tokens, fonts (`Inter`, `JetBrains Mono`), and the `vrt-stage` wrapper with
  padding `var(--space-4)` and background `var(--bg)` under
  `layout: "fullscreen"`.
- `.storybook/vitest.setup.ts` only registers `setProjectAnnotations([preview])`
  and freezes `vi.setSystemTime()`. It MUST NOT mutate DOM styles or inject
  global `afterEach` screenshot hooks.
- MUST NOT set a 1440×900 or 320×240 viewport for a component shot or centre
  the Storybook canvas (`layout: "centered"`). The 1440×900 board belongs to
  the Playwright page spec (`playwright.config.ts`) only.
- Stories and visual tests live beside the code: `button.stories.tsx` and
  `button.visual.test.tsx` next to `button.tsx`.

## Running the check

- `pnpm run visual:test` (or `make visual`) runs all `src/**/*.visual.test.tsx`
  in Chromium against `.storybook/baselines/`.
- During local iteration on one component, pass its visual test file:
  `pnpm exec vitest run --project visual src/components/ui/button.visual.test.tsx`.
  Before handoff, the full `pnpm run visual:test` suite MUST pass.
- `pnpm run visual:update` is used only for derived product states that have
  no PNG in `shots/components/<Name>/`, and only after a human confirms the
  rendered baseline.
- CI runs `pnpm run visual:test` in its own job against the committed
  `.storybook/baselines/` without needing access to `MDx3R/luminescence-design`.

## VRT policy

A primitive's variation matrix is NOT repeated in this repository when the
design system already captures it. Every retained VRT case MUST have an explicit
reason stated as the defect class it catches.

| Level              | Scope & components                                             | Rule                                                                                                                                                             |
| ------------------ | -------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **A. Primitives**  | `Tile`, `Icon`, `Kbd`, `Rail`, `StatusIndicator`               | `Tile`: minimal set; `Icon`: one case per breakage class and `stroke-<size>` + unit test for glyph parity; `Kbd`, `Rail`, `StatusIndicator`: one case per state. |
| **B. Interactive** | `Button`, `IconButton`, `Menu`, `Popover`, `Tooltip`, `Toast`  | Cover all states defined in `preview.html`.                                                                                                                      |
| **C. Screens**     | Full 1440×900 pages (including `P-1` single-screen components) | Verified via Playwright against `tests/artboards/<Screen>.png` (`maxDiffPixelRatio: 0.005` / 0.5%).                                                              |

## Discrepancy taxonomy

Every visual diff MUST be classified before deciding on an action:

| Code    | Scope                                                                                        | Resolution                                                                                 |
| ------- | -------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| `DS-1`  | Token value or CSS variable divergence in `luminescence-design` (`tokens.json` / system CSS) | Fix in `MDx3R/luminescence-design`.                                                        |
| `DS-2`  | Component markup or styling defect in `design-system/project/components/<Name>/preview.html` | Fix in `MDx3R/luminescence-design`.                                                        |
| `DS-3`  | Outdated or inconsistent reference PNG in `shots/components/<Name>/` or `shots/artboards/`   | Fix in `MDx3R/luminescence-design`.                                                        |
| `DS-4`  | Icon SVG asset defect in `design-system/project/assets/Icons/*.svg`                          | Fix in `MDx3R/luminescence-design`.                                                        |
| `DS-5`  | Screen artboard (`project/<Screen>.dc.html`) discrepancy against DS components or tokens     | Fix in `MDx3R/luminescence-design`.                                                        |
| `DS-6`  | Missing token, state, or component variant in `luminescence-design`                          | Fix in `MDx3R/luminescence-design`.                                                        |
| `WEB-1` | Live component markup, class, token, or style regression in `src/` against DS `preview.html` | Fix in `luminescence-web` (`src/`).                                                        |
| `WEB-2` | Story, test, font/CSS setup, or interaction harness defect in `luminescence-web`             | Fix in `luminescence-web` (`*.stories.tsx`, `*.visual.test.tsx`, `.storybook/`).           |
| `H-1`   | Rendering environment difference (font rasterization, anti-aliasing, subpixel rounding)      | Diagnose harness/font setup; escalate if unresolvable at `threshold: 0`.                   |
| `H-2`   | Capture framing, viewport, timing, or animation artifact in the test harness                 | Fix capture setup in `luminescence-web` test/story harness.                                |
| `P-1`   | Screen-only component without a `shots/components/` folder (e.g. `HomeComposer`)             | No `.storybook/baselines/` VRT; verify in 1440×900 Playwright page spec & artboard tokens. |

A `DS-*` discrepancy MUST be resolved via a commit in
`MDx3R/luminescence-design` (and then copied into `.storybook/baselines/` or
`tests/artboards/`), NEVER by editing or regenerating the baseline in
`luminescence-web`.

## Verdicts

| Verdict       | Action                                                                                                                                            |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| `regression`  | Fix the component or the story (`WEB-*`, `H-2`).                                                                                                  |
| `intentional` | Only after the system shot is updated in `MDx3R/luminescence-design` (`DS-*`), copied to `.storybook/baselines/`, and the comparison is repeated. |
| `ambiguous`   | Stop work.                                                                                                                                        |

A red diff is fixed in our code; the system shot MUST NOT be bent towards the
browser. A red diff without a named declaration behind the fix is not a fix: it
is a guess that happened to pass.

`.vitest/`, `test-results/`, `playwright-report/`, and `storybook-static/` MUST
NOT enter git.
