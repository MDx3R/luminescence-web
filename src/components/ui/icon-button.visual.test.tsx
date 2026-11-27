import { composeStories } from "@storybook/react-vite";
import { describe, expect, test } from "vitest";
import { page, userEvent } from "vitest/browser";

import * as stories from "@/components/ui/icon-button.stories";

const {
  Rest,
  Hover,
  Selected,
  Focus,
  Toolbar,
  ToolbarHover,
  ToolbarSelected,
  ToolbarFocus,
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
      await userEvent.hover(page.getByTestId("vrt-stage"), {
        position: { x: 2, y: 2 },
      });
    }
  });

  test("pressed", async () => {
    await Selected.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "IconButton/pressed"
    );
  });

  test("focus", async () => {
    await Focus.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "IconButton/focus"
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
      await userEvent.hover(page.getByTestId("vrt-stage"), {
        position: { x: 2, y: 2 },
      });
    }
  });

  test("toolbar-pressed", async () => {
    await ToolbarSelected.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "IconButton/toolbar-pressed"
    );
  });

  test("toolbar-focus", async () => {
    await ToolbarFocus.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "IconButton/toolbar-focus"
    );
  });
});
