import { composeStories } from "@storybook/react-vite";
import { describe, expect, test } from "vitest";
import { page } from "vitest/browser";

import * as stories from "@/components/ui/popover.stories";

const { ChatOrchestrator } = composeStories(stories);

describe("Popover", () => {
  test("chat-orchestrator", async () => {
    await ChatOrchestrator.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "Popover/chat-orchestrator"
    );
  });
});
