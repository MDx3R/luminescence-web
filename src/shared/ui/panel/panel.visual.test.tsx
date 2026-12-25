import { composeStories } from "@storybook/react-vite";
import { describe, expect, test } from "vitest";
import { page } from "vitest/browser";

import * as stories from "./panel.stories";

const { FolderChat } = composeStories(stories);

describe("Panel", () => {
  test("folder-chat", async () => {
    await FolderChat.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "Panel/folder-chat"
    );
  });
});
