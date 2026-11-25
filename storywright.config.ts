import { defineConfig } from "@storywright/cli";

export default defineConfig({
  storybook: {
    staticDir: "storybook-static",
    buildCommand: "corepack pnpm exec storybook build --stats-json",
  },
  browsers: ["chromium"],
  browserOptions: {
    chromium: {
      viewport: { width: 1280, height: 720 },
      deviceScaleFactor: 1,
    },
  },
  screenshot: {
    fullPage: false,
    animations: "disabled",
    threshold: 0,
    maxDiffPixelRatio: 0,
    freezeTime: "2026-10-25T14:10:00+03:00",
    timezone: "Europe/Moscow",
    locale: "ru-RU",
  },
  storage: {
    provider: "local",
    local: { baselineDir: ".storywright/baselines" },
  },
});
