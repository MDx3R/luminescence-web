import { composeStories } from "@storybook/react-vite";
import { describe, expect, test } from "vitest";
import { page } from "vitest/browser";

import * as stories from "@/features/chats/components/confirmation-card.stories";

const { Safe, Dangerous } = composeStories(stories);

describe("Permission", () => {
  test("safe", async () => {
    await Safe.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "Permission/safe"
    );
  });

  test("dangerous", async () => {
    await Dangerous.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "Permission/dangerous"
    );
  });
});
