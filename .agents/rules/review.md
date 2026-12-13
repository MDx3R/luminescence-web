---
trigger: always_on
description: Mandatory independent subagent review gate — isolated audit of every change against .agents/rules/*.md and the user's task requirements before handoff or merge
---

# Independent subagent review

Every non-trivial change (application code, architecture, components, screens,
tests, configuration, or agent rules) MUST pass an audit by an **independent
reviewer subagent** before handoff or merge. Pure read-only Q&A turns that
modify no repository files are exempt.

## Independence & isolation

- **Fresh reviewer context:** invoke a separate reviewer subagent (e.g.
  `research` or a dedicated read-only reviewer) that did NOT author the changes.
  The author MUST NOT self-approve its own work.
- **Unbiased brief:** provide the reviewer ONLY with factual inputs:
  1. The user's original request and explicit acceptance criteria.
  2. The list of changed files / diff scope (the reviewer MUST inspect the
     actual files and `git diff` directly, never rely solely on the author's
     summary).
  3. The applicable `.agents/rules/*.md` files.
- MUST NOT prime the reviewer with leading conclusions ("looks good, please
  confirm") or justifications for rule violations.

## Two mandatory audit axes

Every review MUST verify **both** axes independently:

### 1. Subject-matter & task completeness

- Every requirement, state, and edge case from the user's task is implemented
  accurately — no silent omissions, partial stubs, or unrequested scope creep.
- Domain logic, data flow, error paths, and UI interactions are sound and backed
  by honest tests (no fake fixtures, skipped tests, raised timeouts, or weakened
  assertions).
- Required verification gates (`pnpm lint`, `pnpm typecheck`,
  `pnpm run format:check`, `pnpm test`, and `make visual` / `make playwright`
  when UI or screens are touched) actually passed on the final state of the
  tree.

### 2. Compliance with `.agents/rules/*.md`

Audit the diff strictly against every applicable project rule:

- `architecture.md` — FSD layer order, unidirectional imports, zero sibling
  cross-imports, Public API (`index.ts`), thin `src/app/` routes, RSC
  boundaries, no new files in retired legacy folders.
- `code-style.md` — TypeScript strictness (no `any`, `import type`, proper
  narrowing), React 19 / Next.js 16 conventions, Tailwind v4 + `cn`/`cva`,
  Blink LayoutNG single text node rule, Russian "why" comments, zero dead code
  or `console.log`.
- `design-system.md` & `screens.md` — tokens only (no literals), DS component
  reuse, Russian copy, zero invented controls/routes/breakpoints, semantics and
  accessibility.
- `data.md` — TanStack Query vs Zustand ownership, `queryOptions` in `api/`,
  `HydrationBoundary`, `respond`, `getNow`.
- `testing.md` & `visual-regression.md` — right test suite per change, real
  production components in stories, explicit `toMatchScreenshot`, zero
  unauthorized edits to protected zones.
- `engineering-standards.md` — stock tooling, no custom wrappers or patches,
  single canonical convention, YAGNI.

## Review output & verdicts

Every finding MUST specify:

- **Severity:** `blocker` (MUST be resolved before handoff/merge) or `nit`
  (optional, non-blocking).
- **Location:** exact file path and line range.
- **Violation:** the specific `.agents/rules/<file>.md` clause or task
  requirement that is violated, and why.

The reviewer MUST conclude with an explicit verdict:

| Verdict             | Action                                                                                                      |
| ------------------- | ----------------------------------------------------------------------------------------------------------- |
| `APPROVED`          | Zero `blocker` findings. Safe to hand off or merge.                                                         |
| `CHANGES_REQUESTED` | One or more `blocker` findings. Author MUST fix all blockers, re-run affected gates, and request re-review. |

## Fix & escalation loop

- When the verdict is `CHANGES_REQUESTED`, the author fixes every `blocker`,
  re-runs the affected verification commands, and sends the updated changes back
  to the reviewer subagent (via `send_message` to the same reviewer or a fresh
  reviewer) until the verdict is `APPROVED`.
- The author MUST NOT override or ignore a `blocker` finding. If a finding
  exposes an ambiguity in the requirements or artboard, stop and escalate to the
  user.
- The final response to the user SHOULD note that independent subagent review
  passed (and list any deferred `nit` items if relevant).
