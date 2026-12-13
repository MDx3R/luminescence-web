import { composeStories } from "@storybook/react-vite";
import { describe, expect, test } from "vitest";
import { page, userEvent } from "vitest/browser";

import * as stories from "./segmented-control.stories";

const { Default, WithIcons, Hover, Focus, Disabled } = composeStories(stories);

describe("SegmentedControl", () => {
  test("default", async () => {
    await Default.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "SegmentedControl/default"
    );
  });

  test("with-icons", async () => {
    await WithIcons.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "SegmentedControl/with-icons"
    );
  });

  test("hover", async () => {
    await Hover.run();
    const target = page.getByRole("button", { name: "Файлы" });
    try {
      await userEvent.hover(target);
      await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
        "SegmentedControl/hover"
      );
    } finally {
      await userEvent.unhover(target, { position: { x: 0, y: 0 } });
    }
  });

  test("focus", async () => {
    await Focus.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "SegmentedControl/focus"
    );
  });

  test("disabled", async () => {
    await Disabled.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "SegmentedControl/disabled"
    );
  });
});
