import { composeStories } from "@storybook/react-vite";
import { describe, expect, test } from "vitest";
import { page, userEvent } from "vitest/browser";

import * as stories from "@/components/ui/menu.stories";

const { Open } = composeStories(stories);

describe("Menu", () => {
  test("menu", async () => {
    await Open.run();
    const target = page.getByRole("menuitem", { name: "Закрепить" });
    try {
      await userEvent.hover(target);
      await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
        "Menu/menu"
      );
    } finally {
      await userEvent.unhover(target, { position: { x: 0, y: 0 } });
    }
  });
});
