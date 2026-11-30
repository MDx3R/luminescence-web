import { composeStories } from "@storybook/react-vite";
import { describe, expect, test } from "vitest";
import { page } from "vitest/browser";

import * as stories from "@/features/folders/components/folder-picker.stories";

const { Picker } = composeStories(stories);

describe("FolderPicker", () => {
  test("picker", async () => {
    await Picker.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "FolderPicker/picker"
    );
  });
});
