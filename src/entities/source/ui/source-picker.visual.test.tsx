import { composeStories } from "@storybook/react-vite";
import { describe, expect, test } from "vitest";
import { page } from "vitest/browser";

import * as stories from "./source-picker.stories";

const { FolderSources, ChatSources, MentionList } = composeStories(stories);

describe("SourcePicker", () => {
  test("folder-sources", async () => {
    await FolderSources.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "SourcePicker/folder-sources"
    );
  });

  test("chat-sources", async () => {
    await ChatSources.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "SourcePicker/chat-sources"
    );
  });

  test("mention-list", async () => {
    await MentionList.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "SourcePicker/mention-list"
    );
  });
});
