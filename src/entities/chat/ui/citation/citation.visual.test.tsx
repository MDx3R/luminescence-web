import { composeStories } from "@storybook/react-vite";
import { describe, expect, it } from "vitest";
import { page } from "vitest/browser";

import * as stories from "./citation.stories";

const { Badge, Card } = composeStories(stories);

describe("Citation visual", () => {
  it("matches Citation/badge", async () => {
    await Badge.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "Citation/badge"
    );
  });

  it("matches Citation/card", async () => {
    await Card.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "Citation/card"
    );
  });
});
