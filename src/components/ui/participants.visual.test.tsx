import { composeStories } from "@storybook/react-vite";
import { describe, expect, test } from "vitest";
import { page } from "vitest/browser";

import * as stories from "@/components/ui/participants.stories";

const { WithMembers, OrchestratorOnly } = composeStories(stories);

describe("Participants", () => {
  test("with-members", async () => {
    await WithMembers.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "Participants/with-members"
    );
  });

  test("orchestrator-only", async () => {
    await OrchestratorOnly.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "Participants/orchestrator-only"
    );
  });
});
