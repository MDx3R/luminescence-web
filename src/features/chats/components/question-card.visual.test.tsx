import { composeStories } from "@storybook/react-vite";
import { describe, expect, test } from "vitest";
import { page } from "vitest/browser";

import * as stories from "@/features/chats/components/question-card.stories";

const { SingleChoice, MultiChoice } = composeStories(stories);

describe("Ask", () => {
  test("single-choice", async () => {
    await SingleChoice.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "Ask/single-choice"
    );
  });

  test("multi-choice", async () => {
    await MultiChoice.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "Ask/multi-choice"
    );
  });
});
