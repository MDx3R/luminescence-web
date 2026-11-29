import { composeStories } from "@storybook/react-vite";
import { describe, expect, test } from "vitest";
import { page } from "vitest/browser";

import * as stories from "@/components/ui/chip.stories";

const { Scope, Mention } = composeStories(stories);

describe("Chip", () => {
  test("scope", async () => {
    await Scope.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot("Chip/scope");
  });

  test("mention", async () => {
    await Mention.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "Chip/mention"
    );
  });
});
