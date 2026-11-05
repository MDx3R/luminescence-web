<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Дизайн-система

Токены, компоненты и иконки Luminescence лежат в `design-system/`:

- `design-system/README.md` — принципы, голос и текст, цвет, типографика, компоновка. Читать перед новым экраном.
- `design-system/tokens.json` — все значения: цвета, отступы, радиусы, тени, размеры, толщины линий. Значения в коде брать из токенов. Если нужного токена нет, не вводить новое значение молча: отметить в итоговом ответе.
- `design-system/components/<Имя>/README.md` и `preview.html` — правила компонента и эталонная разметка. Перед созданием компонента проверить, нет ли его уже.
- `design-system/icons/*.svg` — иконки. Свои не рисовать, если есть подходящая.

Правила текста и клавиш: интерфейс на русском; сочетания клавиш словами через « + » («Ctrl + K»), без значков ⌘ ⌥ ⇧ ⌫. Если значения в `src/app/globals.css` расходятся с `tokens.json`, отметить это в отчёте и не переписывать глобальные стили молча.
