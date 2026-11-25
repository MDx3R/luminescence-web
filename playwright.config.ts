import { defineConfig } from "@playwright/test";

/**
 * Кадр профиля — артборд 1440×900. Сервер этого worktree слушает 3010,
 * чтобы не задеть эталон Главной на 3000.
 */
export default defineConfig({
  testDir: "tests",
  fullyParallel: true,
  forbidOnly: true,
  retries: 0,
  reporter: "list",
  use: {
    baseURL: "http://localhost:3010",
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 1,
    locale: "ru-RU",
    timezoneId: "Europe/Moscow",
    reducedMotion: "reduce",
  },
  webServer: {
    command: "corepack pnpm dev --port 3010",
    url: "http://localhost:3010",
    reuseExistingServer: true,
    timeout: 120_000,
  },
});
