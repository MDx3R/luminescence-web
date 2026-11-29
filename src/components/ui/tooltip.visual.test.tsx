import { composeStories } from "@storybook/react-vite";
import { describe, expect, test } from "vitest";
import { page, userEvent } from "vitest/browser";

import * as stories from "@/components/ui/tooltip.stories";

const { NewChat, SwitchFolder, Comment } = composeStories(stories);

async function assertTooltip(label: string, screenshotName: string) {
  const button = page.getByRole("button", { name: label });
  try {
    await userEvent.hover(button);
    const contentEl = document.body.querySelector(
      '[data-slot="tooltip-content"]'
    );
    expect(contentEl).not.toBeNull();
    const triggerEl = await button.element();
    const gap = Math.round(
      contentEl!.getBoundingClientRect().top -
        triggerEl.getBoundingClientRect().bottom
    );
    expect(gap).toBe(6);
    const stage = page.getByTestId("vrt-stage");
    await expect
      .poll(async () => (await stage.element()).getBoundingClientRect().height)
      .toBeGreaterThan(62);
    await expect(stage).toMatchScreenshot(screenshotName);
  } finally {
    await userEvent.unhover(button, { position: { x: 0, y: 0 } });
  }
}

describe("Tooltip", () => {
  test("new-chat", async () => {
    await NewChat.run();
    await assertTooltip("Новый чат", "Tooltip/new-chat");
  });

  test("switch-folder", async () => {
    await SwitchFolder.run();
    await assertTooltip("Сменить папку", "Tooltip/switch-folder");
  });

  test("comment", async () => {
    await Comment.run();
    await assertTooltip("Комментарий", "Tooltip/comment");
  });
});
