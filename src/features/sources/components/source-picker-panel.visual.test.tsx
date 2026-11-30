import { composeStories } from "@storybook/react-vite";
import { describe, expect, test } from "vitest";
import { page } from "vitest/browser";

import * as stories from "@/features/sources/components/source-picker-panel.stories";

const { ChatSources, FolderSources } = composeStories(stories);

describe("SourcePicker", () => {
  test("chat-sources", async () => {
    await ChatSources.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "SourcePicker/chat-sources"
    );
  });

  test("folder-sources", async () => {
    await FolderSources.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "SourcePicker/folder-sources"
    );
  });
});
