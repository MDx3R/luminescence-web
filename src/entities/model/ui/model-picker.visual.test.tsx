import { composeStories } from "@storybook/react-vite";
import { describe, expect, test } from "vitest";
import { page } from "vitest/browser";

import * as stories from "./model-picker.stories";

const { QuickMenu, Catalog, SonnetSelected, CatalogQuery } =
  composeStories(stories);

describe("ModelPicker", () => {
  test("quick-menu", async () => {
    await QuickMenu.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "ModelPicker/quick-menu"
    );
  });

  test("catalog", async () => {
    await Catalog.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "ModelPicker/catalog"
    );
  });

  test("sonnet-selected", async () => {
    await SonnetSelected.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "ModelPicker/sonnet-selected"
    );
  });

  test("catalog-query", async () => {
    await CatalogQuery.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "ModelPicker/catalog-query"
    );
  });
});
