import { composeStories } from "@storybook/react-vite";
import { describe, expect, test } from "vitest";
import { page } from "vitest/browser";

import * as stories from "@/features/documents/components/document-view.stories";

const { Visual, Markdown } = composeStories(stories);

describe("Document", () => {
  test("visual", async () => {
    await Visual.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "Document/visual"
    );
  });

  test("markdown", async () => {
    await Markdown.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "Document/markdown"
    );
  });
});
