import { composeStories } from "@storybook/react-vite";
import { describe, expect, it } from "vitest";
import { page } from "vitest/browser";

import * as stories from "./document.stories";

const { Visual, Table, Highlights, Markdown } = composeStories(stories);

describe("Document visual", () => {
  it.each([
    ["visual", Visual],
    ["table", Table],
    ["highlights", Highlights],
    ["markdown", Markdown],
  ] as const)("matches Document/%s", async (shotId, Story) => {
    await Story.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      `Document/${shotId}`
    );
  });
});
