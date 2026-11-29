import { composeStories } from "@storybook/react-vite";
import { describe, expect, test } from "vitest";
import { page, userEvent } from "vitest/browser";

import * as stories from "@/components/ui/segmented-control.stories";

const {
  SourceType,
  SourceTypeLabels,
  ReasoningDepth,
  LongHistory,
  Hover,
  Focus,
  Disabled,
} = composeStories(stories);

describe("SegmentedControl", () => {
  test("source-type", async () => {
    await SourceType.run();
    const target = page.getByRole("button", { name: "Файлы" });
    try {
      await userEvent.hover(target);
      await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
        "SegmentedControl/source-type"
      );
    } finally {
      await userEvent.unhover(target, { position: { x: 0, y: 0 } });
    }
  });

  test("source-type-labels", async () => {
    await SourceTypeLabels.run();
    const target = page.getByRole("button", { name: "Файлы" });
    try {
      await userEvent.hover(target);
      await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
        "SegmentedControl/source-type-labels"
      );
    } finally {
      await userEvent.unhover(target, { position: { x: 0, y: 0 } });
    }
  });

  test("reasoning-depth", async () => {
    await ReasoningDepth.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "SegmentedControl/reasoning-depth"
    );
  });

  test("long-history", async () => {
    await LongHistory.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "SegmentedControl/long-history"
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
