# luminescence-web

Фронтенд Luminescence: платформа, где из агентов собирается граф, а граф запускается в папке с источниками. Сейчас интерфейс работает на демо-данных, бэкенда нет.

## Стек

- Next.js 16 (App Router, Turbopack, `cacheComponents`, `typedRoutes`), React 19, TypeScript в строгом режиме
- Tailwind CSS v4, токены темы в `src/app/globals.css`
- Компоненты в стиле shadcn base-nova на Base UI, иконки lucide
- Zustand для состояния интерфейса, TanStack Query для данных
- @xyflow/react для холста графа, react-resizable-panels для панелей
- Vitest, ESLint (без предупреждений), Prettier, pnpm

## Скрипты

```bash
pnpm install
pnpm dev           # http://localhost:3000
pnpm build && pnpm start
pnpm typecheck
pnpm lint
pnpm test
pnpm format        # format:check для проверки
```

Docker: `docker build -t luminescence-web .` собирает standalone-образ на node 22.

## Структура

```
src/
  app/              маршруты; (workspace) — экраны с панелью иконок и сайдбаром
  components/       общие компоненты: ui/ (кит), sidebar/, icons.tsx
  features/         модули по сущностям
    workspace/      панель иконок, левый сайдбар, каркас экрана
    graph-editor/   холст, узлы, рёбра, инспектор, стор редактора
    graphs/ presets/ folders/ sources/   модель, запросы, панели сайдбара
  mocks/            демо-данные и respond() вместо сети
  stores/           глобальные сторы Zustand
  lib/              утилиты и маршруты
```

Каждый модуль держит `model.ts` (типы), `api.ts` (`queryOptions` поверх моков) и `components/`. Серверные страницы и раскладка загружают данные заранее и передают их браузеру через `HydrationBoundary`. Когда появится бэкенд, заменить нужно функции в `api.ts` и часы в `src/lib/clock.ts` (в демо время заморожено).

## Что готово

- Каркас: панель иконок, сворачиваемый сайдбар (папки и чаты, мои агенты, пресеты ассистентов, источники, компоненты), библиотека на весь экран
- Источники: папка или вся библиотека, фильтр по областям знаний и тегам
- Редактор графа «Курсовая работа (стандарт)»: этапы и рамки этапов, агенты, HILT, инструменты, доработки, миникарта, инспектор узла (вкладка «Общее»)

Остальные графы собраны из цепочки шагов без инструментов (`src/mocks/graph-builder.ts`). Экраны чата, документа, источника и библиотеки пока заглушки.
