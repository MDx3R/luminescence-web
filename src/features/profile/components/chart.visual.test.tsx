import { composeStories } from "@storybook/react-vite";
import { describe, expect, test } from "vitest";
import { page } from "vitest/browser";

import * as stories from "@/features/profile/components/chart.stories";

const { Kpis, Tokens, Models, Library } = composeStories(stories);

describe("Chart", () => {
  test("kpis", async () => {
    await Kpis.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "Chart/kpis"
    );
  });

  test("tokens", async () => {
    await Tokens.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "Chart/tokens"
    );
  });

  test("models", async () => {
    await Models.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "Chart/models"
    );
  });

  test("library", async () => {
    await Library.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "Chart/library"
    );
  });
});
