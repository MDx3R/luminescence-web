import { setProjectAnnotations } from "@storybook/react-vite";
import { beforeAll, beforeEach, vi } from "vitest";

import * as projectAnnotations from "./preview";

const annotations = setProjectAnnotations([projectAnnotations]);

const REQUIRED_FACES = [
  "400 14px Inter",
  "500 14px Inter",
  "600 16px Inter",
  '400 14px "JetBrains Mono"',
  '500 12px "JetBrains Mono"',
] as const;

async function ensureDesignFonts() {
  await document.fonts.ready;
  const sample = "Сохранить Ctrl + K [1]";
  await Promise.all(
    REQUIRED_FACES.map((face) => document.fonts.load(face, sample))
  );
  await document.fonts.ready;

  const missing = REQUIRED_FACES.filter(
    (face) => !document.fonts.check(face, sample)
  );
  if (missing.length > 0) {
    throw new Error(
      `Failed to load required design fonts: ${missing.join(", ")}`
    );
  }
}

beforeAll(async () => {
  await annotations.beforeAll?.();
  await ensureDesignFonts();
});
beforeEach(() => {
  vi.setSystemTime(new Date("2026-10-25T14:10:00+03:00"));
});
