import { composeStories } from "@storybook/react-vite";
import { describe, expect, test } from "vitest";
import { page } from "vitest/browser";

import * as stories from "@/features/documents/chat-panel/components/folder-chat-panel.stories";

const { Panel } = composeStories(stories);

describe("FolderChatPanel", () => {
  test("panel", async () => {
    await Panel.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "FolderChatPanel/panel"
    );
  });
});
