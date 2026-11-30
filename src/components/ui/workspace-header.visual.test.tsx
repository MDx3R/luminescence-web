import { composeStories } from "@storybook/react-vite";
import { describe, expect, test } from "vitest";
import { page } from "vitest/browser";

import * as stories from "@/components/ui/workspace-header.stories";

const { FolderDocument, LooseChat, Source, Preset } = composeStories(stories);

describe("WorkspaceHeader", () => {
  test("folder-document", async () => {
    await FolderDocument.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "WorkspaceHeader/folder-document"
    );
  });

  test("loose-chat", async () => {
    await LooseChat.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "WorkspaceHeader/loose-chat"
    );
  });

  test("source", async () => {
    await Source.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "WorkspaceHeader/source"
    );
  });

  test("preset", async () => {
    await Preset.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "WorkspaceHeader/preset"
    );
  });
});
