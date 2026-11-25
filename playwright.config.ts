import { defineConfig } from "@playwright/test";

/**
 * Каталог библиотеки смотрит только этот worktree.
 * Порт 3000 занят эталоном главной и здесь не поднимается.
 */
export default defineConfig({
  testDir: "tests",
  fullyParallel: true,
  forbidOnly: true,
  retries: 0,
  reporter: "list",
  use: {
    baseURL: "http://localhost:3030",
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 1,
    locale: "ru-RU",
    timezoneId: "Europe/Moscow",
    reducedMotion: "reduce",
  },
  webServer: {
    command: "corepack pnpm dev --port 3030",
    url: "http://localhost:3030",
    reuseExistingServer: true,
    timeout: 120_000,
  },
});
