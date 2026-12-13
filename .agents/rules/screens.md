---
trigger: always_on
description: How a screen is built from its artboard and when it may be handed over — markup, semantics, comparison verdicts and closing evidence
---

# Screens

An artboard is `project/<Screen>.dc.html` in
[MDx3R/luminescence-design](https://github.com/MDx3R/luminescence-design) at
1440×900. The live page is `src/` on Next.js. Visual values come from
`design-system.md`; data lives by `data.md`.

## Routes

Addresses come from `@/shared/config/routes`; a new screen adds its path there
rather than inlining a string in a component. Route files in `src/app/` stay
thin and render screen compositions from `src/views/` (see `architecture.md`).

| Address          | Screen   |
| ---------------- | -------- |
| `/`              | Home     |
| `/chats/:id`     | Chat     |
| `/documents/:id` | Document |
| `/sources/:id`   | Source   |
| `/library`       | Library  |
| `/agents`        | Agents   |
| `/profile`       | Profile  |

Ask, Confirm, Edits and the chat side panel are states of these pages. They
MUST NOT get their own route.

## Markup

- A screen of the accepted version contains the artboard markup and nothing
  beyond it. An own control, label, state, route, breakpoint or animation MUST
  NOT be added.
- An adaptive layout at 375 or 768 that the artboard does not show MUST NOT be
  invented: record the gap and ask.
- The "Why this way" (`rationale`) column of `<Screen>Notes.dc.html` MUST NOT be
  transferred into the interface.
- Semantics MUST be real: a button is `button`, a link is a link, a field is
  bound to its label, and an icon without text has an accessible name.
- Focus MUST be visible.
- Colour MUST NOT be the only carrier of status.

## Comparison verdicts

A page is not handed over until the live screen at 1440×900 has been verified
by layout and token inspection against its `.dc.html` artboard. Canvas zoom and
the comment column are out of scope. Every discrepancy MUST first be assigned a
taxonomy class (`DS-*`, `WEB-*`, `H-*`, `P-1` — see `visual-regression.md`)
before receiving a verdict:

| Verdict       | Action                                                |
| ------------- | ----------------------------------------------------- |
| `regression`  | Fix it. This is the only verdict that allows an edit. |
| `intentional` | A human confirms it.                                  |
| `ambiguous`   | Stop work.                                            |

One edit carries one reason. A neighbouring block that drifted from the
artboard after a fix is itself a `regression`.

An edit that fixes a `regression` MUST NOT change the API of a shared
component with shots in the system; such a change starts the algorithm in
`visual-regression.md`.

## Closing evidence

| Scope                          | Evidence                                                                                                                                                     |
| ------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Function, rule, store          | Vitest — `testing.md`                                                                                                                                        |
| Artboard match, scenario, a11y | `make playwright` (`tests/artboards/<Screen>.png` at `maxDiffPixelRatio: 0.005`, behavioral E2E, `axe-core`) in `mcr.microsoft.com/playwright:v1.65.1-noble` |
| Shared component with shots    | `make visual` / `make ds-sync` — `visual-regression.md`                                                                                                      |

The 1440×900 screen is verified by layout and token inspection against `project/<Screen>.dc.html` and, at final screen assembly (`WEB-3`), by its Playwright page spec (`make playwright` in `mcr.microsoft.com/playwright:v1.65.1-noble`) against the DS-synced artboard baseline in `tests/artboards/<Screen>.png` (`maxDiffPixelRatio: 0.005`), behavioral scenarios, and `axe-core` (zero exclusions) across all 12 artboards. During component refactoring (`WEB-1..WEB-2`), artboard VRT is deferred while Component VRT (`make visual`, `threshold: 0`) is the active visual gate.

CI `verify` checks byte-for-byte SHA parity of DS-owned baselines against `luminescence-design@<sha>`. PRs outside `design-system.version` bumps MUST NOT alter protected zones (`design-system.version`, DS-owned baselines, VRT/Playwright thresholds, or `.github/workflows/ci.yml`). Every branch MUST pass mandatory independent reviewer subagent verification before merging.
