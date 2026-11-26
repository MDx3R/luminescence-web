import { composeStories } from "@storybook/react-vite";
import { describe, expect, test } from "vitest";
import { page, userEvent } from "vitest/browser";

import * as stories from "@/components/ui/tooltip.stories";

const { NewChat, SwitchFolder, Comment } = composeStories(stories);

describe("Tooltip", () => {
  test("new-chat", async () => {
    await NewChat.run();
    const button = page.getByRole("button", { name: "Новый чат" });
    await userEvent.hover(button);
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "Tooltip/new-chat"
    );
    await userEvent.hover(page.getByRole("document"), {
      position: { x: 0, y: 0 },
    });
  });

  test("switch-folder", async () => {
    await SwitchFolder.run();
    const button = page.getByRole("button", { name: "Сменить папку" });
    await userEvent.hover(button);
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "Tooltip/switch-folder"
    );
    await userEvent.hover(page.getByRole("document"), {
      position: { x: 0, y: 0 },
    });
  });

  test("comment", async () => {
    await Comment.run();
    const button = page.getByRole("button", { name: "Комментарий" });
    await userEvent.hover(button);
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "Tooltip/comment"
    );
  });
});
