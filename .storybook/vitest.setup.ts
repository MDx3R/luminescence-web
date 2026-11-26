import { setProjectAnnotations } from "@storybook/react-vite";
import { beforeAll, beforeEach, vi } from "vitest";

import * as projectAnnotations from "./preview";

const annotations = setProjectAnnotations([projectAnnotations]);

beforeAll(annotations.beforeAll);
beforeEach(async () => {
  vi.setSystemTime(new Date("2026-10-25T14:10:00+03:00"));
  await document.fonts.ready;
});
