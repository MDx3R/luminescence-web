import { composeStories } from "@storybook/react-vite";
import { describe, expect, test } from "vitest";
import { page } from "vitest/browser";

import * as stories from "@/features/documents/components/editing-island.stories";

const { Selection, Toolbar } = composeStories(stories);

describe("EditingIsland", () => {
  test("selection", async () => {
    await Selection.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "EditingIsland/selection"
    );
  });

  test("toolbar", async () => {
    await Toolbar.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "EditingIsland/toolbar"
    );
  });
});
