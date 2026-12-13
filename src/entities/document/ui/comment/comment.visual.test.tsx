import { composeStories } from "@storybook/react-vite";
import { describe, expect, it } from "vitest";
import { page } from "vitest/browser";

import * as stories from "./comment.stories";

const {
  NoteEmpty,
  NoteFilled,
  Thread,
  Working,
  AgentMention,
  PinDefault,
  PinWorking,
  PinUnread,
} = composeStories(stories);

describe("Comment visual", () => {
  it.each([
    ["note-empty", NoteEmpty],
    ["note-filled", NoteFilled],
    ["thread", Thread],
    ["working", Working],
    ["agent-mention", AgentMention],
    ["pin-default", PinDefault],
    ["pin-working", PinWorking],
    ["pin-unread", PinUnread],
  ] as const)("matches Comment/%s", async (shotId, Story) => {
    await Story.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      `Comment/${shotId}`
    );
  });
});
