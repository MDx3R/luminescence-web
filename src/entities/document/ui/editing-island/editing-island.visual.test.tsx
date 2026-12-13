import { composeStories } from "@storybook/react-vite";
import { describe, expect, it } from "vitest";
import { page } from "vitest/browser";

import * as stories from "./editing-island.stories";

const { Toolbar } = composeStories(stories);

describe("EditingIsland visual", () => {
  it("matches EditingIsland/toolbar", async () => {
    await Toolbar.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "EditingIsland/toolbar"
    );
  });
});
