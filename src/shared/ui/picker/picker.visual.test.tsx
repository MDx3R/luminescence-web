import { composeStories } from "@storybook/react-vite";
import { describe, expect, test } from "vitest";
import { page } from "vitest/browser";

import * as stories from "./picker.stories";

const { Default, Empty } = composeStories(stories);

describe("Picker", () => {
  test("default", async () => {
    await Default.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "Picker/default"
    );
  });

  test("empty", async () => {
    await Empty.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "Picker/empty"
    );
  });
});
