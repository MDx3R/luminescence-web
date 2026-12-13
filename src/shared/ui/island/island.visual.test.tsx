import { composeStories } from "@storybook/react-vite";
import { describe, expect, test } from "vitest";
import { page } from "vitest/browser";

import * as stories from "./island.stories";

const { Folder, Source } = composeStories(stories);

describe("Island", () => {
  test("folder", async () => {
    await Folder.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "Island/folder"
    );
  });

  test("source", async () => {
    await Source.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "Island/source"
    );
  });
});
