import { composeStories } from "@storybook/react-vite";
import { describe, expect, test } from "vitest";
import { page } from "vitest/browser";

import * as stories from "@/features/agents/icon-picker.stories";

const { LetterAndGlyph } = composeStories(stories);

describe("IconPicker", () => {
  test("letter-and-glyph", async () => {
    await LetterAndGlyph.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "IconPicker/letter-and-glyph"
    );
  });
});
