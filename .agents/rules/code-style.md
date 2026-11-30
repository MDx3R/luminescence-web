---
trigger: glob
globs: **/src/**/*.ts, **/src/**/*.tsx, **/src/**/*.mts, **/tests/**/*.ts, **/tests/**/*.tsx, **/.storybook/**, *.ts, *.mts, *.mjs
description: TypeScript, React and module conventions — formatting, strictness, naming, layout, server/client boundary, dead code
---

# Code

## Gates

`pnpm lint` and `pnpm typecheck` MUST pass. An ESLint warning is an error —
`eslint` runs with `--max-warnings 0`. Formatting is Prettier's job: double
quotes, semicolons, ES5 trailing commas, 80 columns, Tailwind classes sorted
by the plugin. A hand-written format that diverges from Prettier MUST NOT
stay.

## TypeScript

- Strictness is mandated by `tsconfig.json`: `strict`,
  `noUncheckedIndexedAccess`, `noFallthroughCasesInSwitch`. Turning any of
  them off MUST NOT happen in a feature branch.
- `any` MUST NOT appear. `unknown` plus a narrowing check is the replacement.
- `!` and a type assertion are allowed only where a check has already narrowed
  the value, with a comment saying why the compiler cannot see it.
- Type-only imports use `import type`
  (`@typescript-eslint/consistent-type-imports`).
- An unused argument starts with `_`; an unused variable MUST NOT be kept.

## Naming

| Entity    | Convention           | Example                                   |
| --------- | -------------------- | ----------------------------------------- |
| File      | kebab-case           | `more-toggle.tsx`, `use-save-shortcut.ts` |
| Component | PascalCase function  | `function MoreToggle()`                   |
| Hook      | `use` prefix         | `useSaveShortcut`                         |
| Test      | beside the module    | `routes.test.ts`                          |
| Story     | beside the component | `more-toggle.stories.tsx`                 |

## Module layout

- An entity module lives in `src/features/<name>/`: `model.ts` — types and
  pure rules, `api.ts` — requests, `components/` — its screens and pieces.
- Application-wide pieces live in `src/components/` and `src/lib/`.
- Imports across module boundaries use `@/`. A `../` path across a directory
  boundary is rejected by `no-restricted-imports` and MUST NOT be worked
  around.
- Import order is alphabetical within groups, blank line between groups;
  `@/**` counts as internal.

## Server and client

- A server component stays a server component.
- `"use client"` is placed on the file that needs state, an effect or the
  browser, and MUST NOT be lifted above that file.
- Data, cache and store placement is decided by `data.md`, not by the
  component that happens to read it.

## Styles

- Classes are assembled through `cn` from `src/lib/utils.ts`.
- A variant matrix is expressed with `cva`, not with string concatenation.
- Colour and size values come from the design system, per `design-system.md`;
  a literal value in a class is that rule's defect, not this one's.

## JSX & Text Rendering

- **Blink LayoutNG Single Text Node Rule:** in JSX, interpolate dynamic
  counters and labels inside a single template literal (e.g.,
  ``{`${count} шага`}``) rather than adjacent JSX expressions
  (`{count} шага`) to avoid multi-`Text`-node shaping kerning diffs in Chromium.

## Comments and dead code

- A comment explains why the line is what it is, in Russian.
- A comment that restates the function name MUST NOT be written.
- Code that nothing calls and a dependency that an existing package already
  replaces MUST NOT be added.
