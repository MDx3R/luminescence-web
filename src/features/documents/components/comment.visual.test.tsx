import { composeStories } from "@storybook/react-vite";
import { describe, expect, test } from "vitest";
import { page } from "vitest/browser";

import * as stories from "@/features/documents/components/comment.stories";

const {
  AgentChipEmpty,
  AgentChipFilled,
  NoteEmpty,
  NoteFilled,
  Thread,
  SuggestedEdit,
} = composeStories(stories);

describe("Comment", () => {
  test("agent-chip-empty", async () => {
    await AgentChipEmpty.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "Comment/agent-chip-empty"
    );
  });

  test("agent-chip-filled", async () => {
    await AgentChipFilled.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "Comment/agent-chip-filled"
    );
  });

  test("note-empty", async () => {
    await NoteEmpty.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "Comment/note-empty"
    );
  });

  test("note-filled", async () => {
    await NoteFilled.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "Comment/note-filled"
    );
  });

  test("thread", async () => {
    await Thread.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "Comment/thread"
    );
  });

  test("suggested-edit", async () => {
    await SuggestedEdit.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "Comment/suggested-edit"
    );
  });
});
