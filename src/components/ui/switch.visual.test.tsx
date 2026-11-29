import { composeStories } from "@storybook/react-vite";
import { describe, expect, test } from "vitest";
import { page, userEvent } from "vitest/browser";

import * as stories from "@/components/ui/switch.stories";

const {
  Off,
  On,
  Hover,
  OnHover,
  Pressed,
  OnPressed,
  Focus,
  OnFocus,
  Disabled,
  OnDisabled,
} = composeStories(stories);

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
    const target = page.getByRole("switch");
    try {
      await userEvent.hover(target);
      await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
        "Switch/hover"
      );
    } finally {
      await userEvent.unhover(target, { position: { x: 0, y: 0 } });
    }
  });

  test("on-hover", async () => {
    await OnHover.run();
    const target = page.getByRole("switch");
    try {
      await userEvent.hover(target);
      await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
        "Switch/on-hover"
      );
    } finally {
      await userEvent.unhover(target, { position: { x: 0, y: 0 } });
    }
  });

  test("pressed", async () => {
    await Pressed.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "Switch/pressed"
    );
  });

  test("on-pressed", async () => {
    await OnPressed.run();
    const target = page.getByRole("switch");
    try {
      await userEvent.hover(target);
      await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
        "Switch/on-pressed"
      );
    } finally {
      await userEvent.unhover(target, { position: { x: 0, y: 0 } });
    }
  });

  test("focus", async () => {
    await Focus.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "Switch/focus"
    );
  });

  test("on-focus", async () => {
    await OnFocus.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "Switch/on-focus"
    );
  });

  test("disabled", async () => {
    await Disabled.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "Switch/disabled"
    );
  });

  test("on-disabled", async () => {
    await OnDisabled.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "Switch/on-disabled"
    );
  });
});
