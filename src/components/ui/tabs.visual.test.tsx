import { composeStories } from "@storybook/react-vite";
import { describe, expect, test } from "vitest";
import { page, userEvent } from "vitest/browser";

import * as stories from "@/components/ui/tabs.stories";

const { Underline, Hover, Focus, Disabled } = composeStories(stories);

describe("Tabs", () => {
  test("tabs", async () => {
    await Underline.run();
    await userEvent.tab();
    await userEvent.keyboard("{ArrowRight}{ArrowRight}{ArrowRight}");
    await expect(page.getByRole("tab", { name: "Доступ" })).toHaveFocus();
    const target = page.getByRole("tab", { name: "Инструкции" });
    try {
      await userEvent.hover(target);
      await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
        "Tabs/tabs"
      );
    } finally {
      await userEvent.unhover(target, { position: { x: 0, y: 0 } });
    }
  });

  test("hover", async () => {
    await Hover.run();
    const target = page.getByRole("tab", { name: "Инструкции" });
    try {
      await userEvent.hover(target);
      await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
        "Tabs/hover"
      );
    } finally {
      await userEvent.unhover(target, { position: { x: 0, y: 0 } });
    }
  });

  test("focus", async () => {
    await Focus.run();
    await userEvent.tab();
    await expect(page.getByRole("tab", { name: "Доступ" })).toHaveFocus();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot("Tabs/focus");
  });

  test("disabled", async () => {
    await Disabled.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "Tabs/disabled"
    );
  });
});
