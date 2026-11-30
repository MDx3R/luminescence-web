import { composeStories } from "@storybook/react-vite";
import { describe, expect, test } from "vitest";
import { page } from "vitest/browser";

import * as stories from "@/features/documents/components/island.stories";

const { Folder, Source, Edits, AboveEdit } = composeStories(stories);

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

  test("edits", async () => {
    await Edits.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "Island/edits"
    );
  });

  test("above-edit", async () => {
    await AboveEdit.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "Island/above-edit"
    );
  });
});
