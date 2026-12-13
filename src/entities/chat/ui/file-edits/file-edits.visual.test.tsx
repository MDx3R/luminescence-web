import { composeStories } from "@storybook/react-vite";
import { describe, expect, it } from "vitest";
import { page } from "vitest/browser";

import * as stories from "./file-edits.stories";

const { InlineEdit, PendingEdit, FolderChanges } = composeStories(stories);

describe("FileEdits visual", () => {
  it("matches FileEdits/inline-edit", async () => {
    await InlineEdit.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "FileEdits/inline-edit"
    );
  });

  it("matches FileEdits/pending-edit", async () => {
    await PendingEdit.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "FileEdits/pending-edit"
    );
  });

  it("matches FileEdits/folder-changes", async () => {
    await FolderChanges.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "FileEdits/folder-changes"
    );
  });
});
