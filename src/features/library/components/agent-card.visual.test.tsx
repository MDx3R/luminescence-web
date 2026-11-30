import { composeStories } from "@storybook/react-vite";
import { describe, expect, test } from "vitest";
import { page } from "vitest/browser";

import * as stories from "@/features/library/components/agent-card.stories";

const { Card } = composeStories(stories);

describe("AgentCard", () => {
  test("card", async () => {
    await Card.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "AgentCard/card"
    );
  });
});
