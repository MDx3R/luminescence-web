import { composeStories } from "@storybook/react-vite";
import { describe, expect, test } from "vitest";
import { page, userEvent } from "vitest/browser";

import * as stories from "@/components/ui/switch.stories";

const { Off, On, Hover } = composeStories(stories);

describe("Switch", () => {
  test("off", async () => {
    await Off.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot("Switch/off");
  });

  test("on", async () => {
    await On.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot("Switch/on");
  });

  test("hover", async () => {
    await Hover.run();
    await userEvent.hover(page.getByRole("switch"));
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "Switch/hover"
    );
  });
});
