import { composeStories } from "@storybook/react-vite";
import { describe, expect, test } from "vitest";
import { page } from "vitest/browser";

import * as stories from "./chip.stories";

const composed = composeStories(stories);

const CASES = [
  // Область поиска с плиткой папки и кнопкой сброса.
  ["scope", composed.Scope],
  // Упоминание агента в чате и композиторе.
  ["mention", composed.Mention],
  // Тег в библиотеке и фильтрах.
  ["tag", composed.Tag],
] as const;

describe("Chip", () => {
  test.each(CASES)("%s", async (id, Story) => {
    await Story.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(`Chip/${id}`);
  });
});
