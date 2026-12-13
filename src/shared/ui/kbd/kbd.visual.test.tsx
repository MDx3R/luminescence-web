import { composeStories } from "@storybook/react-vite";
import { describe, expect, test } from "vitest";
import { page } from "vitest/browser";

import * as stories from "./kbd.stories";

const composed = composeStories(stories);

const CASES = [
  // Одиночная клавиша Esc.
  ["single", composed.Single],
  // Сочетание клавиш Ctrl + K через «+».
  ["combo", composed.Combo],
] as const;

describe("Kbd", () => {
  test.each(CASES)("%s", async (id, Story) => {
    await Story.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(`Kbd/${id}`);
  });
});
