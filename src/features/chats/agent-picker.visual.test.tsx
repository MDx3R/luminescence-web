import { composeStories } from "@storybook/react-vite";
import { describe, expect, test } from "vitest";
import { page } from "vitest/browser";

import * as stories from "@/features/chats/agent-picker.stories";

const { FolderOrchestrator, ChatOrchestrator } = composeStories(stories);

describe("AgentPicker", () => {
  test("folder-orchestrator", async () => {
    await FolderOrchestrator.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "AgentPicker/folder-orchestrator"
    );
  });

  test("chat-orchestrator", async () => {
    await ChatOrchestrator.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "AgentPicker/chat-orchestrator"
    );
  });
});
