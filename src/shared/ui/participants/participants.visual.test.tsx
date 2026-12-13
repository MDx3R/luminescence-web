import { composeStories } from "@storybook/react-vite";
import { describe, expect, test } from "vitest";
import { page } from "vitest/browser";

import * as stories from "./participants.stories";

const composed = composeStories(stories);

const CASES = [
  // Поповер с оркестратором и двумя приглашёнными участниками.
  ["with-members", composed.WithMembers],
  // Поповер только с оркестратором, без приглашённых участников.
  ["orchestrator-only", composed.OrchestratorOnly],
] as const;

describe("Participants", () => {
  test.each(CASES)("%s", async (id, Story) => {
    await Story.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      `Participants/${id}`
    );
  });
});
