# luminescence-web

Фронтенд Luminescence: папки, чаты, документы, источники, ассистент с пресетами, модели и библиотека пресетов. Сейчас интерфейс работает на демо-данных, бэкенда нет.

## Стек

- Next.js 16 (App Router, Turbopack, `cacheComponents`, `typedRoutes`), React 19, TypeScript в строгом режиме
- Tailwind CSS v4, токены темы в `src/app/globals.css`
- Компоненты в стиле shadcn base-nova на Base UI, иконки lucide
- Zustand для состояния интерфейса, TanStack Query для данных
- react-resizable-panels для панелей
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

Docker: `docker build -t luminescence-web .` собирает standalone-образ на node 22, `docker compose up --build` запускает его на http://localhost:3000.

## Структура

```
src/
  app/              маршруты; (workspace) — экраны с панелью иконок и сайдбаром
  components/       общие компоненты: ui/ (кит), sidebar/, icons.tsx
  features/         модули по сущностям
    workspace/      панель иконок, левый сайдбар, каркас экрана
    chats/          экран чата: лента, поле ввода, карта запроса, ассистент чата
    presets/ folders/ sources/ documents/ library/   модель, запросы, панели
    models/         каталог моделей и режим Auto
  mocks/            демо-данные и respond() вместо сети
  stores/           глобальные сторы Zustand
  lib/              утилиты и маршруты
```

Каждый модуль держит `model.ts` (типы), `api.ts` (`queryOptions` поверх моков) и `components/`. Серверные страницы и раскладка загружают данные заранее и передают их браузеру через `HydrationBoundary`. Когда появится бэкенд, заменить нужно функции в `api.ts` и часы в `src/lib/clock.ts` (в демо время заморожено).

## Что готово

- Каркас: панель иконок, сворачиваемый сайдбар (папки и чаты, пресеты ассистентов, источники), библиотека пресетов на весь экран
- Источники: папка или вся библиотека, фильтр по областям знаний и тегам
- Чат с ассистентом «Как оформить список литературы»: ход ответа, ссылки на источники, сведения о генерации, что спросить дальше и сохранение ответа как источника; поле ввода с выбором источников, пресета, модели и голосовым вводом; правая панель с картой запроса и настройками ассистента чата

Остальные чаты открываются пустыми.
