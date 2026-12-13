import { composeStories } from "@storybook/react-vite";
import { describe, expect, test } from "vitest";
import { page } from "vitest/browser";

import * as stories from "./folder-picker.stories";

const { Picker, EmptySearch } = composeStories(stories);

describe("FolderPicker", () => {
  test("picker", async () => {
    await Picker.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "FolderPicker/picker"
    );
  });

  test("empty-search", async () => {
    await EmptySearch.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "FolderPicker/empty-search"
    );
  });
});
