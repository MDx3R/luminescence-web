---
trigger: glob
globs: **/src/**/*.ts, **/src/**/*.tsx
description: Data ownership — TanStack Query for server-shaped data, Zustand for UI state, one clock, mocked reads through respond
---

# Data

## Ownership

- A list, an entity or a setting that a server would return lives in TanStack
  Query.
- UI state the server does not have — an open panel, a selected section, a
  draft before submit — lives in Zustand.
- The same fact MUST NOT be stored in two places. A React context or a private
  cache for a server list MUST NOT be introduced.

## Queries

- A query is described by a `queryOptions` factory in the entity's `api/`
  segment (`src/entities/<entity>/api/`, re-exported from its Public API).
- A key is composed from the general root to the specific: the list, then one
  record. A component receives ready `queryOptions` and MUST NOT assemble a
  key itself.
- On the server every render gets its own client from
  `makeQueryClient` (`@/shared/api/query-client`).
- A page loads its data ahead of render and hands it over through
  `HydrationBoundary`, so the browser MUST NOT request it a second time.
- `fetch` MUST NOT be called from a component, and a query MUST NOT be
  created inside a component body.

## Mocks without a backend

- Reads go through `respond` from `@/shared/api/respond` (with fixtures in
  `src/entities/<entity>/api/mocks/`): it returns a copy and keeps the
  asynchronous contract. The source mock MUST NOT be mutated.
- A write reaches the cache of the same key through a pure function in the
  owning slice's `model/`; no mutation goes around the cache.
- When the network arrives, only the body of `queryFn` and the mutations are
  replaced. The key and the contract stay.
- A mock contract changes only together with the artboard that displays it.

## Time

- Time comes from `getNow` in `@/shared/lib/clock`. `Date.now()` and
  `new Date()` in a list, in a prerender or in a test MUST NOT be called:
  the display and the server render would otherwise diverge.
- A relative timestamp is computed from `getNow`, not from the wall clock.
