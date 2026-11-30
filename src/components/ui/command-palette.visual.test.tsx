import { composeStories } from "@storybook/react-vite";
import { describe, expect, test } from "vitest";
import { page } from "vitest/browser";

import * as stories from "@/components/ui/command-palette.stories";

const { Palette } = composeStories(stories);

describe("CommandPalette", () => {
  test("palette", async () => {
    await Palette.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "CommandPalette/palette"
    );
  });
});
