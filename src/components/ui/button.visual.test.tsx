import { composeStories } from "@storybook/react-vite";
import { describe, expect, test } from "vitest";
import { page, userEvent } from "vitest/browser";

import * as stories from "@/components/ui/button.stories";

const { Fill, Line, Quiet, Danger, LineHover, FillFocus } =
  composeStories(stories);

describe("Button", () => {
  test("fill", async () => {
    await Fill.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "Button/fill"
    );
  });

  test("line", async () => {
    await Line.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "Button/line"
    );
  });

  test("quiet", async () => {
    await Quiet.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "Button/quiet"
    );
  });

  test("danger", async () => {
    await Danger.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "Button/danger"
    );
  });

  test("line-hover", async () => {
    await LineHover.run();
    const target = page.getByRole("button", { name: "Наведение" });
    try {
      await userEvent.hover(target);
      await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
        "Button/line-hover"
      );
    } finally {
      await userEvent.unhover(target, { position: { x: 0, y: 0 } });
    }
  });

  test("fill-focus", async () => {
    await FillFocus.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "Button/fill-focus"
    );
  });
});
