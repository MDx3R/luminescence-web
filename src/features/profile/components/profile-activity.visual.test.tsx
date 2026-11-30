import { composeStories } from "@storybook/react-vite";
import { describe, expect, test } from "vitest";
import { page } from "vitest/browser";

import * as stories from "@/features/profile/components/profile-activity.stories";

const { Grid } = composeStories(stories);

describe("Activity", () => {
  test("grid", async () => {
    await Grid.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "Activity/grid"
    );
  });
});
