<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Дизайн-система

Вид продукта задаёт репозиторий [MDx3R/luminescence-design](https://github.com/MDx3R/luminescence-design): его `design-system/project/` и артборды `project/`. Принятую версию держит `design-system.version`.

Обязательные правила проекта лежат в `.agents/rules/` и являются единственным источником истины:

- `engineering-standards.md` — пирамида тестов, штатные инструменты без костылей и патчей, единые конвенции и YAGNI.
- `design-system.md` — токены, принятая версия, компоненты, знаки, текст.
- `screens.md` — сборка экрана по артборду и вердикты расхождений.
- `visual-regression.md` — сверка компонента с shots системы.
- `testing.md` — что закрывает Vitest и Playwright.
- `code-style.md` — TypeScript, React, модули.
- `data.md` — Query, Zustand, время, моки.
