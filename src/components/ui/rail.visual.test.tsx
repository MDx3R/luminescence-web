import { composeStories } from "@storybook/react-vite";
import { describe, expect, test } from "vitest";
import { page, userEvent } from "vitest/browser";

import * as stories from "@/components/ui/rail.stories";

const { States, Bottom } = composeStories(stories);

describe("Rail", () => {
  test("states", async () => {
    await States.run();
    const target = page.getByRole("button", { name: "Мои агенты" });
    try {
      await userEvent.hover(target);
      await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
        "Rail/states"
      );
    } finally {
      await userEvent.unhover(target, { position: { x: 0, y: 0 } });
    }
  });

  test("bottom", async () => {
    await Bottom.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "Rail/bottom"
    );
  });
});
