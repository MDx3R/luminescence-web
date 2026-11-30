import { composeStories } from "@storybook/react-vite";
import { describe, expect, test } from "vitest";
import { page } from "vitest/browser";

import * as stories from "@/features/chats/components/file-edits.stories";

const { InlineEdit, PendingEdit, FolderChanges } = composeStories(stories);

describe("FileEdits", () => {
  test("inline-edit", async () => {
    await InlineEdit.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "FileEdits/inline-edit"
    );
  });

  test("pending-edit", async () => {
    await PendingEdit.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "FileEdits/pending-edit"
    );
  });

  test("folder-changes", async () => {
    await FolderChanges.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "FileEdits/folder-changes"
    );
  });
});
