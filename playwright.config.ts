import { defineConfig } from "@playwright/test";

/**
 * Один вьюпорт — артборд 1440×900. Следующий экран копирует этот файл
 * и кладёт свой спек в tests/<page>.spec.ts.
 */
export default defineConfig({
  testDir: "tests",
  fullyParallel: true,
  forbidOnly: true,
  retries: 0,
  reporter: "list",
  use: {
    baseURL: "http://localhost:3002",
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 1,
    locale: "ru-RU",
    timezoneId: "Europe/Moscow",
    reducedMotion: "reduce",
  },
  webServer: {
    command: "node ./node_modules/next/dist/bin/next dev --port 3002",
    url: "http://localhost:3002",
    reuseExistingServer: true,
    timeout: 120_000,
  },
});
