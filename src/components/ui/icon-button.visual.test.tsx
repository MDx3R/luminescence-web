import { composeStories } from "@storybook/react-vite";
import { describe, expect, test } from "vitest";
import { page, userEvent } from "vitest/browser";

import * as stories from "@/components/ui/icon-button.stories";

const {
  Rest,
  Hover,
  Selected,
  Active,
  Focus,
  Disabled,
  Toolbar,
  ToolbarHover,
  ToolbarSelected,
  ToolbarActive,
  ToolbarFocus,
  ToolbarDisabled,
} = composeStories(stories);

describe("IconButton", () => {
  test("search", async () => {
    await Rest.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "IconButton/search"
    );
  });

  test("hover", async () => {
    await Hover.run();
    const button = page.getByRole("button", { name: "Поиск" });
    try {
      await userEvent.hover(button);
      await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
        "IconButton/hover"
      );
    } finally {
      await userEvent.unhover(button, { position: { x: 0, y: 0 } });
    }
  });

  test("pressed", async () => {
    await Selected.run();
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
    const button = page.getByRole("button", { name: "Поиск" });
    try {
      await userEvent.hover(button);
      await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
        "IconButton/toolbar-hover"
      );
    } finally {
      await userEvent.unhover(button, { position: { x: 0, y: 0 } });
    }
  });

  test("toolbar-pressed", async () => {
    await ToolbarSelected.run();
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
});
