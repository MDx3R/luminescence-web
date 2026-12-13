import { composeStories } from "@storybook/react-vite";
import { describe, expect, test } from "vitest";
import { page } from "vitest/browser";

import * as stories from "./icon-picker.stories";

const { Letter, Glyph, Emoji, Photo } = composeStories(stories);

describe("IconPicker", () => {
  test("letter", async () => {
    await Letter.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "IconPicker/letter"
    );
  });

  test("glyph", async () => {
    await Glyph.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "IconPicker/glyph"
    );
  });

  test("emoji", async () => {
    await Emoji.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "IconPicker/emoji"
    );
  });

  test("photo", async () => {
    await Photo.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "IconPicker/photo"
    );
  });
});
