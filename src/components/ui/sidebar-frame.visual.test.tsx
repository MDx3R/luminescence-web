import { composeStories } from "@storybook/react-vite";
import { describe, expect, test } from "vitest";
import { page } from "vitest/browser";

import * as stories from "@/components/ui/sidebar-frame.stories";

const { Zones, Sources, MyAgents } = composeStories(stories);

describe("Sidebar", () => {
  test("zones", async () => {
    await Zones.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "Sidebar/zones"
    );
  });

  test("sources", async () => {
    await Sources.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "Sidebar/sources"
    );
  });

  test("my-agents", async () => {
    await MyAgents.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "Sidebar/my-agents"
    );
  });
});
