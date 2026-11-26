<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Дизайн-система

Система и макеты лежат в репозитории [MDx3R/luminescence-design](https://github.com/MDx3R/luminescence-design). Ссылка на него — только URL; путь к локальному каталогу в правилах, конфиге и коде не пишут.

- `design-system/project/README.md` — принципы, голос и текст, цвет, типографика, компоновка. Читать перед новым экраном.
- `design-system/project/tokens.json` — все значения: цвета, отступы, радиусы, тени, размеры, толщины линий. Значения в коде брать из токенов. Если нужного токена нет, не вводить новое значение молча: отметить в итоговом ответе.
- `design-system/project/components/<Имя>/README.md` и `preview.html` — правила компонента и эталонная разметка. Перед созданием компонента проверить, нет ли его уже.
- `design-system/project/assets/Icons/` — иконки. Свои не рисовать, если есть подходящая.
- `project/<Screen>.dc.html` — артборд экрана. `project/<Screen>Notes.dc.html` в вёрстку не входит.

Правила текста и клавиш: интерфейс на русском; сочетания клавиш словами через « + » («Ctrl + K»), без значков ⌘ ⌥ ⇧ ⌫. В коде токены темы живут в `src/app/globals.css` и совпадают с `tokens.json` принятой версии. Расхождение чинят в задаче, которая это место показывает.

Журнал релизов — `CHANGELOG.md` того репозитория. Какая версия принята этой вёрсткой, записано одной строкой в `design-system.version` (`none`, пока ни один релиз не принят).
