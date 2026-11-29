import { composeStories } from "@storybook/react-vite";
import { describe, expect, test } from "vitest";
import { page } from "vitest/browser";

import * as stories from "@/components/ui/dialog.stories";

const { Open } = composeStories(stories);

describe("Dialog", () => {
  test("delete-folder", async () => {
    await Open.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "Dialog/delete-folder"
    );
  });
});
