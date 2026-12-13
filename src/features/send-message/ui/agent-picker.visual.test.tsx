import { composeStories } from "@storybook/react-vite";
import { describe, expect, test } from "vitest";
import { page } from "vitest/browser";

import * as stories from "./agent-picker.stories";

const {
  FolderOrchestrator,
  ChatOrchestrator,
  OrchestratorSelect,
  MentionList,
} = composeStories(stories);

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

  test("orchestrator-select", async () => {
    await OrchestratorSelect.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "AgentPicker/orchestrator-select"
    );
  });

  test("mention-list", async () => {
    await MentionList.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "AgentPicker/mention-list"
    );
  });
});
