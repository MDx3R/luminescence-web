import { composeStories } from "@storybook/react-vite";
import { describe, expect, test } from "vitest";
import { page } from "vitest/browser";

import * as stories from "./model-config.stories";

const { AutoOn, Manual, ParamsOpen, Panel } = composeStories(stories);

describe("ModelConfig", () => {
  test("auto-on", async () => {
    await AutoOn.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "ModelConfig/auto-on"
    );
  });

  test("manual", async () => {
    await Manual.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "ModelConfig/manual"
    );
  });

  test("params-open", async () => {
    await ParamsOpen.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "ModelConfig/params-open"
    );
  });

  test("panel", async () => {
    await Panel.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "ModelConfig/panel"
    );
  });
});
