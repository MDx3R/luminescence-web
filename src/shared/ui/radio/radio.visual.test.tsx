import { composeStories } from "@storybook/react-vite";
import { describe, expect, test } from "vitest";
import { page, userEvent } from "vitest/browser";

import * as stories from "./radio.stories";

const {
  Idle,
  Selected,
  Hover,
  SelectedHover,
  Pressed,
  Focus,
  SelectedFocus,
  Disabled,
  SelectedDisabled,
} = composeStories(stories);

describe("Radio", () => {
  test("idle", async () => {
    await Idle.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot("Radio/idle");
  });

  test("selected", async () => {
    await Selected.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "Radio/selected"
    );
  });

  test("hover", async () => {
    await Hover.run();
    const target = page.getByRole("radio");
    try {
      await userEvent.hover(target);
      await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
        "Radio/hover"
      );
    } finally {
      await userEvent.unhover(target, { position: { x: 0, y: 0 } });
    }
  });

  test("selected-hover", async () => {
    await SelectedHover.run();
    const target = page.getByRole("radio");
    try {
      await userEvent.hover(target);
      await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
        "Radio/selected-hover"
      );
    } finally {
      await userEvent.unhover(target, { position: { x: 0, y: 0 } });
    }
  });

  test("pressed", async () => {
    await Pressed.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "Radio/pressed"
    );
  });

  test("focus", async () => {
    await Focus.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "Radio/focus"
    );
  });

  test("selected-focus", async () => {
    await SelectedFocus.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "Radio/selected-focus"
    );
  });

  test("disabled", async () => {
    await Disabled.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "Radio/disabled"
    );
  });

  test("selected-disabled", async () => {
    await SelectedDisabled.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "Radio/selected-disabled"
    );
  });
});
