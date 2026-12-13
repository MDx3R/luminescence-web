import { composeStories } from "@storybook/react-vite";
import { describe, expect, test } from "vitest";
import { page } from "vitest/browser";

import * as stories from "./panel.stories";

const { ChatSettings, FolderChat } = composeStories(stories);

describe("Panel", () => {
  test("chat-settings", async () => {
    await ChatSettings.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "Panel/chat-settings"
    );
  });

  test("folder-chat", async () => {
    await FolderChat.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "Panel/folder-chat"
    );
  });
});
