import { composeStories } from "@storybook/react-vite";
import { describe, expect, test } from "vitest";
import { page } from "vitest/browser";

import * as stories from "./icon.stories";

const composed = composeStories(stories);

const CASES = [
  // Иконка шеврона 12px (stroke-12) в обёртке .ico-sm.
  ["sm", composed.Sm],
  // Иконка папки 16px (stroke-16) в обёртке .ico-md.
  ["md", composed.Md],
  // Иконка папки 18px (stroke-18) в обёртке .ico-lg.
  ["lg", composed.Lg],
] as const;

describe("Icon", () => {
  test.each(CASES)("%s", async (id, Story) => {
    await Story.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(`Icon/${id}`);
  });
});
