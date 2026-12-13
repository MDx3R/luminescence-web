import { composeStories } from "@storybook/react-vite";
import { describe, expect, test } from "vitest";
import { page, userEvent } from "vitest/browser";

import * as stories from "./icon-button.stories";

const {
  Search,
  Hover,
  Pressed,
  Active,
  Focus,
  Disabled,
  Toolbar,
  ToolbarHover,
  ToolbarPressed,
  ToolbarActive,
  ToolbarFocus,
  ToolbarDisabled,
  Sm,
} = composeStories(stories);

describe("IconButton", () => {
  test("search", async () => {
    await Search.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "IconButton/search"
    );
  });

  test("hover", async () => {
    await Hover.run();
    const target = page.getByRole("button", { name: "Поиск" });
    try {
      await userEvent.hover(target);
      await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
        "IconButton/hover"
      );
    } finally {
      await userEvent.unhover(target, { position: { x: 0, y: 0 } });
    }
  });

  test("pressed", async () => {
    await Pressed.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "IconButton/pressed"
    );
  });

  test("active", async () => {
    await Active.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "IconButton/active"
    );
  });

  test("focus", async () => {
    await Focus.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "IconButton/focus"
    );
  });

  test("disabled", async () => {
    await Disabled.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "IconButton/disabled"
    );
  });

  test("toolbar", async () => {
    await Toolbar.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "IconButton/toolbar"
    );
  });

  test("toolbar-hover", async () => {
    await ToolbarHover.run();
    const target = page.getByRole("button", { name: "Поиск" });
    try {
      await userEvent.hover(target);
      await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
        "IconButton/toolbar-hover"
      );
    } finally {
      await userEvent.unhover(target, { position: { x: 0, y: 0 } });
    }
  });

  test("toolbar-pressed", async () => {
    await ToolbarPressed.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "IconButton/toolbar-pressed"
    );
  });

  test("toolbar-active", async () => {
    await ToolbarActive.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "IconButton/toolbar-active"
    );
  });

  test("toolbar-focus", async () => {
    await ToolbarFocus.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "IconButton/toolbar-focus"
    );
  });

  test("toolbar-disabled", async () => {
    await ToolbarDisabled.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "IconButton/toolbar-disabled"
    );
  });

  test("sm", async () => {
    await Sm.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "IconButton/sm"
    );
  });
});
