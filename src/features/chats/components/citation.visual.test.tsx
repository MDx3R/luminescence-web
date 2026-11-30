import { composeStories } from "@storybook/react-vite";
import { describe, expect, test } from "vitest";
import { page } from "vitest/browser";

import * as stories from "@/features/chats/components/citation.stories";

const { Inline, Cards } = composeStories(stories);

describe("Citation", () => {
  test("inline", async () => {
    await Inline.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "Citation/inline"
    );
  });

  test("cards", async () => {
    await Cards.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "Citation/cards"
    );
  });
});
