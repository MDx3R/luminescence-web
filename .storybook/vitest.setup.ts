import { setProjectAnnotations } from "@storybook/react-vite";
import { beforeAll, beforeEach, vi } from "vitest";

import * as projectAnnotations from "./preview";

const annotations = setProjectAnnotations([projectAnnotations]);

async function ensureDesignFonts() {
  await document.fonts.ready;
  const sample = "Сохранить Аналитик литературы 12:40";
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
  for (let attempt = 0; attempt < 100; attempt++) {
    const loaded = [...document.fonts].some(
      (face) => face.family === "Inter" && face.status === "loaded"
    );
    if (loaded && document.fonts.check("400 14px Inter", sample)) break;
    await document.fonts.load("400 14px Inter", sample);
    await new Promise((resolve) => setTimeout(resolve, 50));
  }
}

beforeAll(async () => {
  await annotations.beforeAll?.();
  await ensureDesignFonts();
});
beforeEach(() => {
  vi.setSystemTime(new Date("2026-10-25T14:10:00+03:00"));
});
