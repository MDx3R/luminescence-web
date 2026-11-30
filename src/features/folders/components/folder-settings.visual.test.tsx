import { composeStories } from "@storybook/react-vite";
import { describe, expect, test } from "vitest";
import { page } from "vitest/browser";

import * as stories from "@/features/folders/components/folder-settings.stories";

const { Settings } = composeStories(stories);

describe("FolderSettings", () => {
  test("settings", async () => {
    await Settings.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "FolderSettings/settings"
    );
  });
});
