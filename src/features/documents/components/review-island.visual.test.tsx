import { composeStories } from "@storybook/react-vite";
import { describe, expect, test } from "vitest";
import { page } from "vitest/browser";

import * as stories from "@/features/documents/components/review-island.stories";

const { Reviewing, FileChecked } = composeStories(stories);

describe("ReviewIsland", () => {
  test("reviewing", async () => {
    await Reviewing.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "ReviewIsland/reviewing"
    );
  });

  test("file-checked", async () => {
    await FileChecked.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "ReviewIsland/file-checked"
    );
  });
});
