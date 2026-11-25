import { defineConfig } from "@playwright/test";

/**
 * Вьюпорт артборда 1440×900. Сервер этого worktree — порт 3020,
 * чтобы не задеть чужой процесс на 3000.
 */
export default defineConfig({
  testDir: "tests",
  fullyParallel: true,
  forbidOnly: true,
  retries: 0,
  reporter: "list",
  use: {
    baseURL: "http://localhost:3020",
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 1,
    locale: "ru-RU",
    timezoneId: "Europe/Moscow",
    reducedMotion: "reduce",
  },
  webServer: {
    command: "corepack pnpm dev --port 3020",
    url: "http://localhost:3020",
    reuseExistingServer: true,
    timeout: 120_000,
  },
});
