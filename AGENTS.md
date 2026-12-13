<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Design System

The product's appearance is defined by [MDx3R/luminescence-design](https://github.com/MDx3R/luminescence-design): its `design-system/project/` and `project/` artboards. The accepted version is held in `design-system.version`.

Mandatory project rules live in `.agents/rules/` and are the single source of truth:

- `architecture.md` — Feature-Sliced Design (FSD) layers, slices, segments, public APIs, and Next.js App Router boundaries.
- `review.md` — mandatory independent subagent review against `.agents/rules/` and task requirements before handoff or merge.
- `engineering-standards.md` — test pyramid, stock tooling without workarounds or patches, single canonical conventions, and YAGNI.
- `design-system.md` — tokens, accepted version, components, icons, copy.
- `screens.md` — building screens from artboards and discrepancy verdicts.
- `visual-regression.md` — component verification against design system shots.
- `testing.md` — what Vitest and Playwright cover.
- `code-style.md` — TypeScript, React 19, Next.js 16, Tailwind v4, and module conventions.
- `data.md` — Query, Zustand, time, mocks.
