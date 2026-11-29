import { composeStories } from "@storybook/react-vite";
import { describe, expect, test } from "vitest";
import { page, userEvent } from "vitest/browser";

import * as stories from "@/components/ui/checkbox.stories";

const {
  Off,
  Hover,
  Pressed,
  Focus,
  Disabled,
  On,
  OnHover,
  OnPressed,
  OnFocus,
  OnDisabled,
  Mixed,
  MixedFocus,
  MixedDisabled,
} = composeStories(stories);

describe("Checkbox", () => {
  test("off", async () => {
    await Off.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "Checkbox/off"
    );
  });

  test("hover", async () => {
    await Hover.run();
    const target = page.getByRole("checkbox");
    try {
      await userEvent.hover(target);
      await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
        "Checkbox/hover"
      );
    } finally {
      await userEvent.unhover(target, { position: { x: 0, y: 0 } });
    }
  });

  test("pressed", async () => {
    await Pressed.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "Checkbox/pressed"
    );
  });

  test("focus", async () => {
    await Focus.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "Checkbox/focus"
    );
  });

  test("disabled", async () => {
    await Disabled.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "Checkbox/disabled"
    );
  });

  test("on", async () => {
    await On.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "Checkbox/on"
    );
  });

  test("on-hover", async () => {
    await OnHover.run();
    const target = page.getByRole("checkbox");
    try {
      await userEvent.hover(target);
      await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
        "Checkbox/on-hover"
      );
    } finally {
      await userEvent.unhover(target, { position: { x: 0, y: 0 } });
    }
  });

  test("on-pressed", async () => {
    await OnPressed.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "Checkbox/on-pressed"
    );
  });

  test("on-focus", async () => {
    await OnFocus.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "Checkbox/on-focus"
    );
  });

  test("on-disabled", async () => {
    await OnDisabled.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "Checkbox/on-disabled"
    );
  });

  test("mixed", async () => {
    await Mixed.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "Checkbox/mixed"
    );
  });

  test("mixed-focus", async () => {
    await MixedFocus.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "Checkbox/mixed-focus"
    );
  });

  test("mixed-disabled", async () => {
    await MixedDisabled.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "Checkbox/mixed-disabled"
    );
  });
});
