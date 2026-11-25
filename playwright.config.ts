import { defineConfig } from "@playwright/test";

/**
 * Вьюпорт артборда 1440×900. Сервер этого worktree — порт 3001,
 * чтобы не задеть процесс main на 3000.
 */
export default defineConfig({
  testDir: "tests",
  fullyParallel: true,
  forbidOnly: true,
  retries: 0,
  reporter: "list",
  use: {
    baseURL: "http://localhost:3001",
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 1,
    locale: "ru-RU",
    timezoneId: "Europe/Moscow",
    reducedMotion: "reduce",
  },
  webServer: {
    command: "node ./node_modules/next/dist/bin/next dev --port 3001",
    url: "http://localhost:3001",
    reuseExistingServer: true,
    timeout: 120_000,
  },
});
