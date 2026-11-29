import path from "node:path";
import { fileURLToPath } from "node:url";

import type { StorybookConfig } from "@storybook/react-vite";
import tailwindcss from "@tailwindcss/vite";

const root = path.dirname(fileURLToPath(import.meta.url));

const config: StorybookConfig = {
  stories: ["../src/**/*.stories.tsx"],
  addons: ["@storybook/addon-vitest"],
  framework: "@storybook/react-vite",
  previewHead: (head) => `
    ${head}
    <style>
      :root {
        --font-inter: "Inter";
        --font-jetbrains-mono: "JetBrains Mono";
      }
    </style>
  `,
  async viteFinal(existing) {
    existing.plugins = [...(existing.plugins ?? []), tailwindcss()];
    const alias = {
      "@": path.resolve(root, "../src"),
      "next/link": path.resolve(root, "next-link.tsx"),
      "next/navigation": path.resolve(root, "next-navigation.ts"),
    };
    const current = existing.resolve?.alias;
    existing.resolve ??= {};
    existing.resolve.alias = Array.isArray(current)
      ? [
          ...current,
          ...Object.entries(alias).map(([find, replacement]) => ({
            find,
            replacement,
          })),
        ]
      : { ...current, ...alias };
    return existing;
  },
};

export default config;
