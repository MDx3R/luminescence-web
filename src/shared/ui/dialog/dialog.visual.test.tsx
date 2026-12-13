import { composeStories } from "@storybook/react-vite";
import { describe, expect, test } from "vitest";
import { page } from "vitest/browser";

import * as stories from "./dialog.stories";

const { Confirm, FolderSettings, AgentPublish, AgentUpdate } =
  composeStories(stories);

describe("Dialog", () => {
  test("confirm", async () => {
    await Confirm.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "Dialog/confirm"
    );
  });

  test("folder-settings", async () => {
    await FolderSettings.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "Dialog/folder-settings"
    );
  });

  test("agent-publish", async () => {
    await AgentPublish.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "Dialog/agent-publish"
    );
  });

  test("agent-update", async () => {
    await AgentUpdate.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "Dialog/agent-update"
    );
  });
});
