import { composeStories } from "@storybook/react-vite";
import { describe, expect, test } from "vitest";
import { page } from "vitest/browser";

import * as stories from "@/components/ui/kbd.stories";

const { CtrlK, CtrlN, CtrlO, CtrlBackslash, Esc, Backspace } =
  composeStories(stories);

describe("Kbd", () => {
  test("ctrl-k", async () => {
    await CtrlK.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot("Kbd/ctrl-k");
  });

  test("ctrl-n", async () => {
    await CtrlN.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot("Kbd/ctrl-n");
  });

  test("ctrl-o", async () => {
    await CtrlO.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot("Kbd/ctrl-o");
  });

  test("ctrl-backslash", async () => {
    await CtrlBackslash.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "Kbd/ctrl-backslash"
    );
  });

  test("esc", async () => {
    await Esc.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot("Kbd/esc");
  });

  test("backspace", async () => {
    await Backspace.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "Kbd/backspace"
    );
  });
});
