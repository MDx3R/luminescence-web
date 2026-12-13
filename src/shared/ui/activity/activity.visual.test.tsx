import { composeStories } from "@storybook/react-vite";
import { describe, expect, test } from "vitest";
import { page } from "vitest/browser";

import * as stories from "./activity.stories";

const composed = composeStories(stories);

describe("Activity", () => {
  // Теплокарта активности по неделям с подписями месяцев и легендой.
  test("grid", async () => {
    await composed.Grid.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "Activity/grid"
    );
  });
});
