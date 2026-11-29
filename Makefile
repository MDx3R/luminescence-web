PNPM = corepack pnpm
PW_IMAGE := mcr.microsoft.com/playwright:v1.65.1-noble
DOCKER ?= docker --context default
PW_RUN = $(DOCKER) run --rm --ipc=host --init -e COREPACK_ENABLE_DOWNLOAD_PROMPT=0 -e CI=1 -v "$(CURDIR):/work" -v luminescence-web-nm:/work/node_modules -v luminescence-pnpm-store:/root/.local/share/pnpm/store -w /work $(PW_IMAGE)

.DEFAULT_GOAL := dev

.PHONY: dev test lint typecheck ds-sync ds-check check storybook storybook-build visual visual-update playwright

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

# Синхронизация эталонов из luminescence-design по design-system.version
ds-sync:
	$(PNPM) run ds:sync

# Проверка SHA-паритета эталонов с luminescence-design
ds-check:
	$(PNPM) run ds:check

# Тот же набор, что job verify в CI
check: lint typecheck test ds-check

# Сервер Storybook для разработки стори
storybook:
	$(PNPM) run storybook

# Статика документации в storybook-static
storybook-build:
	$(PNPM) run storybook:build

# Визуальная регрессия компонентов Storybook в едином Docker-контейнере
visual:
	$(PW_RUN) sh -lc "command -v pnpm >/dev/null || npm i -g pnpm@10.28.0 && pnpm install --frozen-lockfile && pnpm run visual:test"

# Обновление только derived-эталонов (DS-эталоны защищены ds:check)
visual-update:
	$(PW_RUN) sh -lc "command -v pnpm >/dev/null || npm i -g pnpm@10.28.0 && pnpm install --frozen-lockfile && pnpm run visual:update"
	$(PNPM) run ds:check

# E2E и снимки страниц 1440×900 в едином Docker-контейнере
playwright:
	$(PW_RUN) sh -lc "command -v pnpm >/dev/null || npm i -g pnpm@10.28.0 && pnpm install --frozen-lockfile && pnpm build && pnpm exec playwright test"
