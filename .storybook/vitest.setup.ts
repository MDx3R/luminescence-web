import { setProjectAnnotations } from "@storybook/react-vite";
import { beforeAll, beforeEach, vi } from "vitest";

import * as projectAnnotations from "./preview";

const annotations = setProjectAnnotations([projectAnnotations]);

async function ensureDesignFonts() {
  await document.fonts.ready;
  const sample = "Сохранить Аналитик литературы";
  const loads: Promise<FontFace[]>[] = [];
  for (const size of [10.5, 12, 14, 16, 18, 20]) {
    for (const weight of [400, 500, 600]) {
      loads.push(document.fonts.load(`${weight} ${size}px Inter`, sample));
    }
  }
  for (const size of [10.5, 12, 14]) {
    for (const weight of [400, 500]) {
      loads.push(
        document.fonts.load(`${weight} ${size}px "JetBrains Mono"`, "[1]")
      );
    }
  }
  await Promise.all(loads);
}

beforeAll(async () => {
  await annotations.beforeAll?.();
  await ensureDesignFonts();
});
beforeEach(() => {
  vi.setSystemTime(new Date("2026-10-25T14:10:00+03:00"));
});
