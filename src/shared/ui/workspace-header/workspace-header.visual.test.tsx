import { composeStories } from "@storybook/react-vite";
import { describe, expect, test } from "vitest";
import { page } from "vitest/browser";

import * as stories from "./workspace-header.stories";

const {
  FolderDocument,
  FolderChat,
  LooseChat,
  Source,
  SourceUnsaved,
  ChatWaiting,
  Agent,
} = composeStories(stories);

describe("WorkspaceHeader", () => {
  test("folder-document", async () => {
    await FolderDocument.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "WorkspaceHeader/folder-document"
    );
  });

  test("folder-chat", async () => {
    await FolderChat.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "WorkspaceHeader/folder-chat"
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

  test("source-unsaved", async () => {
    await SourceUnsaved.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "WorkspaceHeader/source-unsaved"
    );
  });

  test("chat-waiting", async () => {
    await ChatWaiting.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "WorkspaceHeader/chat-waiting"
    );
  });

  test("agent", async () => {
    await Agent.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "WorkspaceHeader/agent"
    );
  });
});
