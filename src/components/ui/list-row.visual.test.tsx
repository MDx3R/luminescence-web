import { composeStories } from "@storybook/react-vite";
import { describe, expect, test } from "vitest";
import { page } from "vitest/browser";

import * as stories from "@/components/ui/list-row.stories";

const { Pinned } = composeStories(stories);

describe("ListRow", () => {
  test("pinned", async () => {
    await Pinned.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "ListRow/pinned"
    );
  });
});
