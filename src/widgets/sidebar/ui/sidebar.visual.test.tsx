import { composeStories } from "@storybook/react-vite";
import { describe, expect, test } from "vitest";
import { page } from "vitest/browser";

import * as stories from "./sidebar.stories";

const { FolderChats, FolderDocuments, LooseChats, Sources, MyAgents } =
  composeStories(stories);

describe("Sidebar", () => {
  test("folder-chats", async () => {
    await FolderChats.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "Sidebar/folder-chats"
    );
  });

  test("folder-documents", async () => {
    await FolderDocuments.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "Sidebar/folder-documents"
    );
  });

  test("loose-chats", async () => {
    await LooseChats.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "Sidebar/loose-chats"
    );
  });

  test("sources", async () => {
    await Sources.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "Sidebar/sources"
    );
  });

  test("my-agents", async () => {
    await MyAgents.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "Sidebar/my-agents"
    );
  });
});
