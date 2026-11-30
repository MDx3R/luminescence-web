import { composeStories } from "@storybook/react-vite";
import { describe, expect, test } from "vitest";
import { page } from "vitest/browser";

import * as stories from "@/features/profile/components/account-menu.stories";

const { Menu } = composeStories(stories);

describe("AccountMenu", () => {
  test("menu", async () => {
    await Menu.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "AccountMenu/menu"
    );
  });
});
