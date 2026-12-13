---
trigger: glob
globs: **/src/**/*.ts, **/src/**/*.tsx, **/src/**/*.mts, **/tests/**/*.ts, **/tests/**/*.tsx, **/.storybook/**, *.ts, *.mts, *.mjs
description: TypeScript, React 19, Next.js 16, Tailwind v4 and module code style — formatting, strictness, naming, RSC boundaries, hooks, a11y, performance, and hygiene
---

# Code style

Architecture, layer boundaries, and FSD placement live in `architecture.md`.
Data ownership lives in `data.md`. Visual tokens live in `design-system.md`.

## Gates

- `pnpm lint`, `pnpm typecheck`, and `pnpm run format:check` MUST pass before
  handoff.
- ESLint runs with `--max-warnings 0`: every warning is an error.
- Formatting is exclusively Prettier's job: double quotes, semicolons, ES5
  trailing commas, 80-column print width, and Tailwind class sorting via
  `prettier-plugin-tailwindcss`. Hand-formatted code that diverges from Prettier
  MUST NOT remain.

## TypeScript

- Strict compiler settings in `tsconfig.json` (`strict`,
  `noUncheckedIndexedAccess`, `noFallthroughCasesInSwitch`) MUST NOT be weakened
  or bypassed.
- `any` MUST NOT appear. Use `unknown` with explicit narrowing (type guards or
  runtime checks).
- Non-null assertions (`!`) and type assertions (`as T`) are allowed ONLY when
  control flow has already narrowed the value, accompanied by a Russian comment
  explaining why the compiler cannot prove it. `as unknown as T` is FORBIDDEN.
- Prefer `satisfies` over widening type annotations when preserving literal
  types, and `as const` for immutable lookup tuples/objects.
- Model mutually exclusive states with **discriminated unions** (e.g.
  `{ status: "idle" } | { status: "submitting" } | { status: "error"; message: string }`)
  rather than multiple optional booleans.
- Use `import type` for all type-only imports
  (`@typescript-eslint/consistent-type-imports`).
- Prefer explicit return types on exported pure functions, API mappers, and
  public hooks. React components MAY rely on inferred JSX return types.
- Prefix intentionally unused parameters with `_`; unused variables and imports
  MUST NOT be kept.
- Never suppress compiler or linter errors (`@ts-ignore`, `@ts-expect-error`,
  `eslint-disable`) without an explicit Russian comment justifying why no
  type-safe fix exists.

## React 19 & Next.js 16

- **Function declarations:** declare components as named functions
  (`export function Button({ ... }: ButtonProps)`) — never `React.FC` or
  anonymous default arrow exports (except Next.js convention files `page.tsx`,
  `layout.tsx`, `loading.tsx`, `error.tsx`, `not-found.tsx`, which use
  `export default function ...`).
- **React 19 `ref` as prop:** accept `ref` directly in component props; MUST NOT
  wrap new components in legacy `React.forwardRef`.
- **Server / Client boundary:**
  - Keep components as Server Components by default.
  - Place `"use client"` only on the lowest leaf file that needs React hooks,
    browser APIs, event handlers, or client stores; MUST NOT lift `"use client"`
    above that boundary.
  - Props crossing the Server → Client boundary MUST be plain JSON-serializable
    values (no functions, class instances, or raw `Date` objects).
  - Never import server-only modules into Client Components.
- **Next.js 16 async route APIs:** always `await params`, `await searchParams`,
  `await cookies()`, and `await headers()`. Never read them synchronously.
- **Minimal `useEffect`:**
  - Compute derived values during render instead of synchronizing state in
    `useEffect`.
  - Trigger side effects from user event handlers, not from `useEffect` watching
    state flags.
  - Never fetch server data in `useEffect` — use TanStack Query (`data.md`) or
    Server Component prefetching.
  - Use a `key` prop to reset uncontrolled/local component state instead of an
    effect that clears state.
- **Pragmatic memoization:** do not sprinkle `useMemo` / `useCallback`
  preemptively. Use them only when referential stability is required by a
  downstream effect/subscription, a third-party editor/library (e.g. TipTap), or
  a measured rendering bottleneck.
- **List keys:** always use stable domain IDs as `key`; MUST NOT use array
  indices for dynamic, filterable, or reorderable lists.
- **Clean props & composition:** avoid boolean-flag explosions (`isPrimary`,
  `isGhost`, `isSmall`); model visual variants as discriminated props (`variant`,
  `size`) via `cva`. Prefer composition (`children`, named slots) over deep prop
  drilling.
- **File size & cohesion:** keep components focused on a single responsibility.
  Extract pure transformations into `model/` or `lib/` and complex subtrees into
  cohesive subcomponents when a component becomes hard to scan.

## Naming & co-location

| Entity            | Convention                      | Example                                       |
| ----------------- | ------------------------------- | --------------------------------------------- |
| Directory / slice | `kebab-case`                    | `send-message/`, `chat-panel/`                |
| File              | `kebab-case`                    | `more-toggle.tsx`, `use-save-shortcut.ts`     |
| Component         | `PascalCase` named function     | `export function MoreToggle()`                |
| Props / Type      | `PascalCase` (`<Name>Props`)    | `interface MoreToggleProps` / `type ChatItem` |
| Hook              | `camelCase` with `use` prefix   | `export function useSaveShortcut()`           |
| Constant          | `SCREAMING_SNAKE_CASE`          | `const MAX_TITLE_LENGTH = 120`                |
| Unit test         | Co-located beside the module    | `routes.test.ts`, `chat-model.test.ts`        |
| Story             | Co-located beside the component | `button.stories.tsx`                          |
| Visual test       | Co-located beside the component | `button.visual.test.tsx`                      |

## Imports

- Cross-slice imports MUST go through the target slice's FSD Public API via
  `@/<layer>/<slice>` (see `architecture.md`).
- Relative parent paths (`../*`) are rejected by `no-restricted-imports` and
  MUST NOT be worked around.
- Import groups are ordered `builtin` → `external` → `internal` (`@/**`) →
  `sibling`/`index`, separated by a blank line and sorted alphabetically within
  each group (enforced by ESLint `import/order`).

## Styling & Tailwind v4

- Assemble conditional classes with `cn` from `@/shared/lib/utils`.
- Express component variant matrices with `cva`, never string concatenation or
  nested ternaries inside `className`.
- All colors, spacing, radii, shadows, typography, and motion values MUST come
  from design-system tokens (`design-system.md`). Hardcoded values or dead
  non-`@theme` utility classes are defects.
- Inline `style={{ ... }}` is forbidden for static styling; allow it only for
  truly dynamic runtime values (e.g. CSS custom property bindings, measured
  coordinates, resizable panel sizes).

## Accessibility & interactive primitives

- Use `@base-ui/react` primitives for interactive widgets (Dialog, Menu,
  Popover, Tooltip, Tabs, Checkbox, Radio, Switch) rather than custom `<div>`
  reimplementations.
- Use native semantic HTML (`<button type="button">`, `<a href>`, `<nav>`,
  `<main>`, `<label>`). Every icon-only interactive control MUST have an
  accessible name (`aria-label`).
- Preserve visible keyboard focus styles and keyboard navigation on all
  interactive elements.

## JSX & text rendering

- **Blink LayoutNG Single Text Node Rule:** in JSX, interpolate dynamic
  counters and labels inside a single template literal (e.g.
  ``{`${count} шага`}``) rather than adjacent JSX expressions (`{count} шага`)
  to prevent multi-`Text`-node shaping kerning diffs in Chromium VRT.

## Performance & bundle hygiene

- Import `shared/ui` and `shared/lib` modules directly (e.g.
  `@/shared/ui/button`) rather than through a catch-all barrel.
- Lazy-load heavy client-only subsystems (e.g. rich-text editor plugins) with
  `next/dynamic` when they are not required for the initial screen paint.
- Use `next/link` for internal navigation and `next/font` (or the configured
  self-hosted `.woff2` setup) for typography.

## Comments, logging, and dead code

- Write comments in Russian explaining **why** a non-obvious decision or
  invariant exists — never restate what the code already says.
- MUST NOT commit `console.log`, `console.debug`, commented-out code, unused
  exports, or dependencies duplicating an existing package.
