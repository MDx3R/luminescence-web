import { composeStories } from "@storybook/react-vite";
import { describe, expect, test } from "vitest";
import { page, userEvent } from "vitest/browser";

import * as stories from "@/components/ui/menu.stories";

const { Open } = composeStories(stories);

describe("Menu", () => {
  test("menu", async () => {
    await Open.run();
    await userEvent.hover(page.getByRole("menuitem", { name: "Закрепить" }));
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot("Menu/menu");
  });
});
