import { composeStories } from "@storybook/react-vite";
import { describe, expect, it } from "vitest";
import { page } from "vitest/browser";

import * as stories from "./review-island.stories";

const { Reviewing, FileChecked, AboveEdit, SuggestedEdit } =
  composeStories(stories);

describe("ReviewIsland visual", () => {
  it.each([
    ["reviewing", Reviewing],
    ["file-checked", FileChecked],
    ["above-edit", AboveEdit],
    ["suggested-edit", SuggestedEdit],
  ] as const)("matches ReviewIsland/%s", async (shotId, Story) => {
    await Story.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      `ReviewIsland/${shotId}`
    );
  });
});
