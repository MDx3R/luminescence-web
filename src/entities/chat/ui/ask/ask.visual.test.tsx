import { composeStories } from "@storybook/react-vite";
import { describe, expect, it } from "vitest";
import { page } from "vitest/browser";

import * as stories from "./ask.stories";

const { SingleChoice, MultiChoice } = composeStories(stories);

describe("Ask visual", () => {
  it("matches Ask/single-choice", async () => {
    await SingleChoice.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "Ask/single-choice"
    );
  });

  it("matches Ask/multi-choice", async () => {
    await MultiChoice.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "Ask/multi-choice"
    );
  });
});
