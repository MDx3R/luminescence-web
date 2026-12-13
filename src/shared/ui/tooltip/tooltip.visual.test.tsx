import { composeStories } from "@storybook/react-vite";
import { describe, expect, test } from "vitest";
import { page } from "vitest/browser";

import * as stories from "./tooltip.stories";

const { Text, Shortcut } = composeStories(stories);

describe("Tooltip", () => {
  test("text", async () => {
    await Text.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "Tooltip/text"
    );
  });

  test("shortcut", async () => {
    await Shortcut.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "Tooltip/shortcut"
    );
  });
});
