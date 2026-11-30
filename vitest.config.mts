import path from "node:path";
import { fileURLToPath } from "node:url";

import tailwindcss from "@tailwindcss/vite";
import { playwright } from "@vitest/browser-playwright";
import { defineConfig } from "vitest/config";

const rootDir = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  resolve: { tsconfigPaths: true },
  test: {
    projects: [
      {
        extends: true,
        test: {
          name: "unit",
          environment: "node",
          include: ["src/**/*.test.ts"],
        },
      },
      {
        extends: true,
        plugins: [tailwindcss()],
        optimizeDeps: {
          include: [
            "@base-ui/react/checkbox",
            "@base-ui/react/dialog",
            "@base-ui/react/menu",
            "@base-ui/react/popover",
            "@base-ui/react/radio",
            "@base-ui/react/radio-group",
            "@base-ui/react/switch",
            "@base-ui/react/tabs",
            "@base-ui/react/tooltip",
          ],
        },
        resolve: {
          alias: {
            "next/link": path.resolve(rootDir, ".storybook/next-link.tsx"),
            "next/navigation": path.resolve(
              rootDir,
              ".storybook/next-navigation.ts"
            ),
          },
        },
        test: {
          name: "visual",
          fileParallelism: false,
          include: ["src/**/*.visual.test.tsx"],
          setupFiles: [".storybook/vitest.setup.ts"],
          browser: {
            enabled: true,
            headless: true,
            viewport: { width: 1680, height: 2000 },
            provider: playwright({
              launchOptions: {
                args: ["--font-render-hinting=none", "--disable-lcd-text"],
              },
              contextOptions: {
                locale: "ru-RU",
                timezoneId: "Europe/Moscow",
                reducedMotion: "reduce",
                deviceScaleFactor: 1,
              },
            }),
            instances: [{ browser: "chromium" }],
            expect: {
              toMatchScreenshot: {
                comparatorName: "pixelmatch",
                comparatorOptions: {
                  threshold: 0,
                  allowedMismatchedPixels: 0,
                },
                screenshotOptions: {
                  animations: "disabled",
                  caret: "hide",
                  scale: "css",
                },
                resolveScreenshotPath: ({ arg, ext, root }) =>
                  path.resolve(root, ".storybook/baselines", `${arg}${ext}`),
                resolveDiffPath: ({ arg, ext, root }) =>
                  path.resolve(
                    root,
                    "test-results/storybook-vrt",
                    `${arg}${ext}`
                  ),
              },
            },
          },
        },
      },
    ],
  },
});
