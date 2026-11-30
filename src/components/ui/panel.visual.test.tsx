import { composeStories } from "@storybook/react-vite";
import { describe, expect, test } from "vitest";
import { page } from "vitest/browser";

import * as stories from "@/components/ui/panel.stories";

const { ChatSettings } = composeStories(stories);

describe("Panel", () => {
  test("chat-settings", async () => {
    await ChatSettings.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "Panel/chat-settings"
    );
  });
});
