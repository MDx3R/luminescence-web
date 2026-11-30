import { composeStories } from "@storybook/react-vite";
import { describe, expect, test } from "vitest";
import { page } from "vitest/browser";

import * as stories from "@/components/ui/picker.stories";

const { FolderSwitcher, EmptySearch } = composeStories(stories);

describe("Picker", () => {
  test("folder-switcher", async () => {
    await FolderSwitcher.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "Picker/folder-switcher"
    );
  });

  test("empty-search", async () => {
    await EmptySearch.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "Picker/empty-search"
    );
  });
});
