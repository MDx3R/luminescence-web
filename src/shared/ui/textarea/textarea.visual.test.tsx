import { composeStories } from "@storybook/react-vite";
import { describe, expect, test } from "vitest";
import { page, userEvent } from "vitest/browser";

import * as stories from "./textarea.stories";

const { Idle, Hover, Focus, Disabled, Error, AutoGrow, OverflowScroll } =
  composeStories(stories);

describe("Textarea", () => {
  test("idle", async () => {
    await Idle.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "Textarea/idle"
    );
  });

  test("hover", async () => {
    await Idle.run();
    const idleTarget = page.getByRole("textbox");
    try {
      await userEvent.hover(idleTarget);
      const el = await idleTarget.element();
      await expect
        .poll(() => getComputedStyle(el).borderTopColor)
        .toBe("rgb(201, 198, 187)");
    } finally {
      await userEvent.unhover(idleTarget, { position: { x: 0, y: 0 } });
    }

    await Hover.run();
    const target = page.getByRole("textbox");
    try {
      await userEvent.hover(target);
      await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
        "Textarea/hover"
      );
    } finally {
      await userEvent.unhover(target, { position: { x: 0, y: 0 } });
    }
  });

  test("focus", async () => {
    await Focus.run();
    const el = await page.getByRole("textbox").element();
    if (el instanceof HTMLTextAreaElement) {
      el.setSelectionRange(0, 0);
    }
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "Textarea/focus"
    );
  });

  test("disabled", async () => {
    await Disabled.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "Textarea/disabled"
    );
  });

  test("error", async () => {
    await Error.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "Textarea/error"
    );
  });

  test("auto-grow", async () => {
    await AutoGrow.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "Textarea/auto-grow"
    );
  });

  test("overflow-scroll", async () => {
    await OverflowScroll.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "Textarea/overflow-scroll"
    );
  });
});
