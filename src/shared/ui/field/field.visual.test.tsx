import { composeStories } from "@storybook/react-vite";
import { describe, expect, test } from "vitest";
import { page, userEvent } from "vitest/browser";

import * as stories from "./field.stories";

const {
  Idle,
  Hover,
  Focus,
  SearchFocus,
  Disabled,
  Error,
  TextareaField,
  SelectField,
} = composeStories(stories);

describe("Field", () => {
  test("idle", async () => {
    await Idle.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot("Field/idle");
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
        "Field/hover"
      );
    } finally {
      await userEvent.unhover(target, { position: { x: 0, y: 0 } });
    }
  });

  test("focus", async () => {
    await Focus.run();
    const el = await page.getByRole("textbox").element();
    if (el instanceof HTMLInputElement) {
      el.setSelectionRange(0, 0);
    }
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "Field/focus"
    );
  });

  test("search-focus", async () => {
    await SearchFocus.run();
    const el = await page.getByRole("textbox").element();
    if (el instanceof HTMLInputElement) {
      el.setSelectionRange(0, 0);
    }
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "Field/search-focus"
    );
  });

  test("disabled", async () => {
    await Disabled.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "Field/disabled"
    );
  });

  test("error", async () => {
    await Error.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "Field/error"
    );
  });

  test("textarea", async () => {
    await TextareaField.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "Field/textarea"
    );
  });

  test("select", async () => {
    await SelectField.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "Field/select"
    );
  });
});
