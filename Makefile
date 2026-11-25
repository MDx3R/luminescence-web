PNPM = corepack pnpm
STORYWRIGHT = node node_modules/@storywright/cli/bin/storywright.mjs

.DEFAULT_GOAL := dev

.PHONY: dev test lint typecheck check storybook storybook-build storywright playwright

# Локальная разработка Next.js (порт 3000)
dev:
	$(PNPM) run dev

# Юнит-тесты Vitest
test:
	$(PNPM) run test

# ESLint без предупреждений
lint:
	$(PNPM) run lint

# typegen Next и проверка TypeScript
typecheck:
	$(PNPM) run typecheck

# Тот же набор, что job verify в CI
check: lint typecheck test

# Сервер Storybook для разработки стори
storybook:
	$(PNPM) run storybook

# Статика документации в storybook-static
storybook-build:
	$(PNPM) run storybook:build

# Визуальные эталоны Storywright (локальный CLI)
storywright:
	$(STORYWRIGHT) test

# E2E и снимки страниц 1440×900 (playwright.config.ts)
playwright:
	$(PNPM) exec playwright test