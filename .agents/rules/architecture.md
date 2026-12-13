---
trigger: always_on
description: Feature-Sliced Design (FSD) + Next.js App Router architecture — layers, slices, segments, public APIs, import boundaries, RSC composition, and migration cutover
---

# Architecture (Feature-Sliced Design + Next.js App Router)

The application follows **Feature-Sliced Design (FSD v2.1)** adapted for
**Next.js App Router** (`src/app/`). Every module belongs to exactly one layer,
slice (above `shared`), and segment.

## Layer hierarchy

Layers are ordered strictly from highest to lowest:

```text
src/
├── app/        # App layer + Next.js App Router (thin routes, layouts, providers, globals.css)
├── views/      # FSD Pages layer (named `views` to avoid Next.js Pages Router conflict)
├── widgets/    # Self-contained composite UI blocks (sidebar, chat-panel, document-editor)
├── features/   # User-facing actions & business interactions (send-message, rename-item)
├── entities/   # Domain business objects, data contracts, queries & presentational UI
└── shared/     # Domain-agnostic foundation (DS UI kit, api client, config, lib, assets)
```

> **Why `src/views/` instead of `src/pages/`:** Next.js treats `src/pages/` as
> the legacy Pages Router. Keeping `src/app/` as the App Router and `src/views/`
> as the FSD Pages layer avoids router collisions while preserving a single
> `src/` root.

### Layer responsibilities

| Layer       | Owns                                                                                                                                                                                   | MUST NOT contain                                                                 |
| ----------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| `app/`      | Route files (`page.tsx`, `layout.tsx`, `loading.tsx`, `error.tsx`, `not-found.tsx`), providers, `globals.css`, fonts                                                                   | Business logic, complex UI trees, domain state, or reusable components           |
| `views/`    | Full-screen compositions matching each artboard (`home`, `chat`, `document`, `source`, `library`, `agents`, `profile`)                                                                 | Reusable cross-screen widgets or raw data fetching without `entities`/`features` |
| `widgets/`  | Independent, reusable composite blocks combining `features` and `entities` (e.g. `sidebar`, `workspace-shell`)                                                                         | Direct coupling to a single Next.js route (`useParams` tightly tied to one page) |
| `features/` | Cohesive user actions delivering business value (mutations, interactive flows, forms, filters, shortcuts)                                                                              | Cross-feature imports or unrelated entity definitions                            |
| `entities/` | Domain models (`chat`, `document`, `source`, `folder`, `agent`, `account`, `preset`), `queryOptions`, read UI                                                                          | User interaction flows that mutate other entities or depend on `features/`       |
| `shared/`   | Design-system primitives (`shared/ui`), HTTP/Query transport (`shared/api`), routes (`shared/config`), pure utils (`shared/lib`), domain-agnostic UI infrastructure (e.g. toast store) | Any import from `entities/`, `features/`, `widgets/`, `views/`, or `app/`        |

## Strict import rules

1. **Unidirectional flow:** a module in a layer MAY import ONLY from layers
   strictly below it (`app` → `views` → `widgets` → `features` → `entities` →
   `shared`). Upward imports are FORBIDDEN.
2. **No sibling cross-imports:** a slice MUST NOT import from another slice on
   the same layer (e.g. `features/a` MUST NOT import from `features/b`;
   `widgets/a` MUST NOT import from `widgets/b`). Compose sibling slices in a
   higher layer (`widgets/` or `views/`), or pass collaborators via props/slots
   (composition / inversion of control).
3. **Entity-to-entity references:** avoid coupling `entities/a` to `entities/b`.
   Prefer referencing foreign IDs or composing entities inside `features/` or
   `widgets/`. If a domain contract genuinely requires a type from another
   entity, expose an explicit `@x/<consumer>` public cross-import entrypoint per
   FSD v2.1 rather than importing internal files.
4. **Inside `shared/`:** `shared` has no slices — only segments. Segments in
   `shared/` MAY import from other `shared/` segments (e.g. `shared/ui` MAY
   import `cn` from `@/shared/lib/utils`) without circular dependencies.
5. **No relative parent traversal (`../`):** cross-boundary imports MUST use the
   `@/` path alias. Sibling imports within the same directory use `./`.

## Slices and segments

Every slice in `views/`, `widgets/`, `features/`, and `entities/` is a
`kebab-case` directory containing only the segments it actually needs (YAGNI —
MUST NOT create empty segment folders):

- `ui/` — React components, Storybook stories (`*.stories.tsx`), visual tests
  (`*.visual.test.tsx`).
- `model/` — TypeScript domain types, pure domain functions, state machines,
  Zustand stores, selectors, unit tests (`*.test.ts`).
- `api/` — TanStack Query `queryOptions` factories, mutation hooks, DTO mappers,
  transport calls.
- `lib/` — slice-local pure helpers, formatters, custom hooks (`use-*.ts`).
- `config/` — slice-local constants, static lookup maps.
- `index.ts` — the slice's **Public API**.

### `shared/` segments

- `shared/ui/` — design-system components matching `luminescence-design`
  (`button`, `icon`, `menu`, `popover`, `tooltip`, `toast`, `tile`, `kbd`,
  `rail`, `status-indicator`, etc.) with co-located `*.stories.tsx` and
  `*.visual.test.tsx`.
- `shared/api/` — `query-client.ts`, `respond.ts`, `cached-list.ts`, and base
  fetch/transport utilities (entity mock fixtures live in
  `entities/<entity>/api/mocks/`).
- `shared/config/` — typed route builders (`routes.ts`), application constants.
- `shared/lib/` — pure utilities (`utils.ts` with `cn`, `clock.ts`,
  `word-forms.ts`) and domain-agnostic hooks (`use-save-shortcut.ts`).
- `shared/model/` — strictly domain-agnostic cross-cutting UI state (e.g.
  `toast.ts`). Domain or feature UI state MUST live in its owning slice's
  `model/`, not in `shared/model/`.
- `shared/assets/` — static assets and self-hosted fonts.

## Public API & barrel hygiene

- **Slice encapsulation:** every slice in `views/`, `widgets/`, `features/`, and
  `entities/` MUST expose its Public API through `index.ts` using explicit named
  exports (`export { ChatHeader } from "./ui/chat-header"`). External callers
  MUST import from `@/<layer>/<slice>` and MUST NOT deep-import into another
  slice's internal segments (e.g. `@/entities/chat/model/types` is FORBIDDEN
  outside `entities/chat`).
- **No `export *` across boundaries:** explicit named exports make the public
  contract auditable and prevent accidental leaks of internal helpers.
- **No giant `shared/index.ts` barrel:** `shared/ui/*`, `shared/lib/*`,
  `shared/api/*`, and `shared/config/*` MUST be imported at the segment/module
  level (e.g. `@/shared/ui/button`, `@/shared/lib/utils`,
  `@/shared/config/routes`) to preserve tree-shaking, Turbopack HMR speed, and
  RSC boundaries.
- **RSC-safe entrypoints:** a slice `index.ts` MUST NOT carry `"use client"` at
  the top of the barrel and MUST NOT mix server-only modules (e.g. server
  prefetch helpers, `next/headers`) with client hooks/components in a way that
  breaks the Server/Client boundary. When a slice exposes server-only helpers
  alongside client UI, export server helpers from `index.server.ts` (or a
  dedicated `server.ts` entrypoint) so Client Components never pull server-only
  code into the client bundle.

## Next.js App Router architecture

- **Thin route files (`src/app/`):** `page.tsx` and `layout.tsx` MUST remain
  thin Server Components. Their only job is:
  1. Resolve async `params` / `searchParams` (`await params`, `await searchParams`
     in Next.js 16).
  2. Validate route parameters (calling `notFound()` when invalid).
  3. Prefetch required queries with `makeQueryClient()` and wrap the view in
     `HydrationBoundary` (see `data.md`).
  4. Render a single screen composition imported from `@/views/<screen>`.
- **Typed routes:** `next.config.ts` enables `typedRoutes: true`. All links and
  programmatic navigations MUST use typed route builders from
  `@/shared/config/routes` and `next/link` — never raw hardcoded path strings.
- **Server-first rendering & Cache Components (`cacheComponents: true`):**
  - Default every component to a Server Component.
  - Push `"use client"` to the lowest interactive leaf component.
  - Use the **composition ("donut") pattern**: pass Server Components as
    `children` or named slots into Client Component shells (layouts, panels,
    dialogs) instead of turning the entire subtree into client code.
  - Wrap dynamic/uncached server reads in explicit `<Suspense>` boundaries or
    opt into `"use cache"` with explicit cache lifetime/tags per Next.js 16 docs
    (`node_modules/next/dist/docs/`).
- **Route resilience:** define `not-found.tsx` and route-level `error.tsx`
  boundaries where failure is recoverable; never swallow async errors silently.
- **Zero circular dependencies:** module dependency graphs MUST remain acyclic
  across all layers and within every slice.

## State & data placement in FSD

- **Server-shaped domain data:** TanStack Query `queryOptions` live in
  `entities/<entity>/api/` (or `features/<feature>/api/` for feature-specific
  mutations). See `data.md`.
- **Feature/widget UI state:** Zustand stores live in the owning slice's
  `model/` (e.g. `widgets/sidebar/model/`, `features/rename-item/model/`).
- **Local ephemeral UI state:** keep inside the component (`useState`) when no
  sibling needs to observe it (e.g. hover, local input focus).
- **URL as state:** navigation-relevant state (active route, entity ID, shareable
  tab/filter when defined by the artboard) belongs in the URL, not duplicated in
  Zustand.

## Migration & cutover policy

During the design-system rework, legacy directories (`src/components/`,
`src/lib/`, `src/stores/`, `src/mocks/`, and flat non-FSD `src/features/`) are
being retired:

- All new modules and all reworked screens/components MUST be authored strictly
  in the FSD layout (`src/app/`, `src/views/`, `src/widgets/`, `src/features/`,
  `src/entities/`, `src/shared/`).
- Legacy directories MUST NOT receive new files or new features.
- When a slice or screen is migrated to FSD, update all imports to the new FSD
  Public API and delete the superseded legacy files in the same change — no
  permanent split-brain state (per `engineering-standards.md` §4).
