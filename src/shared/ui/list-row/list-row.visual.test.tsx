import { composeStories } from "@storybook/react-vite";
import { describe, expect, test } from "vitest";
import { page } from "vitest/browser";

import * as stories from "./list-row.stories";

const { Default, Hover, Active, Pinned, MoreToggle } = composeStories(stories);

describe("ListRow", () => {
  test("default", async () => {
    await Default.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "ListRow/default"
    );
  });

  test("hover", async () => {
    await Hover.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "ListRow/hover"
    );
  });

  test("active", async () => {
    await Active.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "ListRow/active"
    );
  });

  test("pinned", async () => {
    await Pinned.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "ListRow/pinned"
    );
  });

  test("more-toggle", async () => {
    await MoreToggle.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "ListRow/more-toggle"
    );
  });
});
