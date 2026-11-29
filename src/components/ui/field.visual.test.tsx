import { composeStories } from "@storybook/react-vite";
import { describe, expect, test } from "vitest";
import { page, userEvent } from "vitest/browser";

import * as stories from "@/components/ui/field.stories";

const {
  FolderName,
  Idle,
  Hover,
  Focus,
  SearchFocus,
  Disabled,
  Error,
  TextareaStory,
  Select,
} = composeStories(stories);

describe("Field", () => {
  test("folder-name", async () => {
    await FolderName.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "Field/folder-name"
    );
  });

  test("idle", async () => {
    await Idle.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot("Field/idle");
  });

  test("hover", async () => {
    await Hover.run();
    const target = page.getByRole("textbox", { name: "Наведение" });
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
    const target = page.getByRole("textbox", { name: "Фокус" });
    await userEvent.tab();
    await expect(target).toHaveFocus();
    const el = await target.element();
    if (el instanceof HTMLInputElement) {
      el.setSelectionRange(0, 0);
    }
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "Field/focus"
    );
  });

  test("search-focus", async () => {
    await SearchFocus.run();
    await userEvent.tab();
    await expect(
      page.getByRole("textbox", { name: "Поиск" })
    ).toHaveFocus();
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
    await TextareaStory.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "Field/textarea"
    );
  });

  test("select", async () => {
    await Select.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "Field/select"
    );
  });
});
