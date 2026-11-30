import { composeStories } from "@storybook/react-vite";
import { describe, expect, test } from "vitest";
import { page } from "vitest/browser";

import * as stories from "@/features/documents/components/toc-menu.stories";

const { Toc } = composeStories(stories);

describe("TocPopover", () => {
  test("toc", async () => {
    await Toc.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "TocPopover/toc"
    );
  });
});
