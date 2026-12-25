import { composeStories } from "@storybook/react-vite";
import { describe, expect, test } from "vitest";
import { page, userEvent } from "vitest/browser";

import * as stories from "./menu.stories";

const { Commands, Account, Toc, Attach } = composeStories(stories);

describe("Menu", () => {
  test("commands", async () => {
    await Commands.run();
    const target = page.getByRole("menuitem", { name: "Закрепить" });
    try {
      await userEvent.hover(target);
      await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
        "Menu/commands"
      );
    } finally {
      await userEvent.unhover(target, { position: { x: 0, y: 0 } });
    }
  });

  test("account", async () => {
    await Account.run();
    const target = page.getByRole("menuitem", { name: "Профиль" });
    try {
      await userEvent.hover(target);
      await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
        "Menu/account"
      );
    } finally {
      await userEvent.unhover(target, { position: { x: 0, y: 0 } });
    }
  });

  test("toc", async () => {
    await Toc.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot("Menu/toc");
  });

  test("attach", async () => {
    await Attach.run();
    const target = page.getByRole("menuitem", { name: /Прикрепить файлы/ });
    try {
      await userEvent.hover(target);
      await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
        "Menu/attach"
      );
    } finally {
      await userEvent.unhover(target, { position: { x: 0, y: 0 } });
    }
  });
});
