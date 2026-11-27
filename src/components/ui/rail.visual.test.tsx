import { composeStories } from "@storybook/react-vite";
import { describe, expect, test } from "vitest";
import { page, userEvent } from "vitest/browser";

import * as stories from "@/components/ui/rail.stories";

const { States } = composeStories(stories);

describe("Rail", () => {
  test("states", async () => {
    await States.run();
    await userEvent.hover(page.getByRole("button", { name: "Мои агенты" }));
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "Rail/states"
    );
  });
});
