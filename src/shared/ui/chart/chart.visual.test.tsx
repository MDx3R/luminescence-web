import { composeStories } from "@storybook/react-vite";
import { describe, expect, test } from "vitest";
import { page } from "vitest/browser";

import * as stories from "./chart.stories";

const composed = composeStories(stories);

const CASES = [
  // Ряд из четырёх KPI-карточек со спарклайнами.
  ["kpis", composed.Kpis],
  // График токенов по дням и полосы по агентам.
  ["tokens", composed.Tokens],
  // Разбивка по моделям и статистика запусков агентов.
  ["models", composed.Models],
  // Полная сводка использования агента в библиотеке.
  ["library", composed.Library],
] as const;

describe("Chart", () => {
  test.each(CASES)("%s", async (id, Story) => {
    await Story.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      `Chart/${id}`
    );
  });
});
