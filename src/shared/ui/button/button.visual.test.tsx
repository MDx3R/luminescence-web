import { composeStories } from "@storybook/react-vite";
import { describe, expect, test } from "vitest";
import { page, userEvent } from "vitest/browser";

import * as stories from "./button.stories";

const {
  Fill,
  FillHover,
  FillPressed,
  FillFocus,
  FillDisabled,
  Line,
  LineHover,
  LinePressed,
  LineFocus,
  LineDisabled,
  Quiet,
  QuietHover,
  QuietPressed,
  QuietFocus,
  QuietDisabled,
  Danger,
  DangerHover,
  DangerPressed,
  DangerFocus,
  DangerDisabled,
  DangerFill,
  PillFill,
  PillLine,
  PillQuiet,
} = composeStories(stories);

describe("Button", () => {
  test("fill", async () => {
    await Fill.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "Button/fill"
    );
  });

  test("fill-hover", async () => {
    await FillHover.run();
    const target = page.getByRole("button", { name: "Сохранить" });
    try {
      await userEvent.hover(target);
      await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
        "Button/fill-hover"
      );
    } finally {
      await userEvent.unhover(target, { position: { x: 0, y: 0 } });
    }
  });

  test("fill-pressed", async () => {
    await FillPressed.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "Button/fill-pressed"
    );
  });

  test("fill-focus", async () => {
    await FillFocus.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "Button/fill-focus"
    );
  });

  test("fill-disabled", async () => {
    await FillDisabled.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "Button/fill-disabled"
    );
  });

  test("line", async () => {
    await Line.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "Button/line"
    );
  });

  test("line-hover", async () => {
    await LineHover.run();
    const target = page.getByRole("button", { name: "Не сейчас" });
    try {
      await userEvent.hover(target);
      await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
        "Button/line-hover"
      );
    } finally {
      await userEvent.unhover(target, { position: { x: 0, y: 0 } });
    }
  });

  test("line-pressed", async () => {
    await LinePressed.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "Button/line-pressed"
    );
  });

  test("line-focus", async () => {
    await LineFocus.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "Button/line-focus"
    );
  });

  test("line-disabled", async () => {
    await LineDisabled.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "Button/line-disabled"
    );
  });

  test("quiet", async () => {
    await Quiet.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "Button/quiet"
    );
  });

  test("quiet-hover", async () => {
    await QuietHover.run();
    const target = page.getByRole("button", { name: "Отмена" });
    try {
      await userEvent.hover(target);
      await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
        "Button/quiet-hover"
      );
    } finally {
      await userEvent.unhover(target, { position: { x: 0, y: 0 } });
    }
  });

  test("quiet-pressed", async () => {
    await QuietPressed.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "Button/quiet-pressed"
    );
  });

  test("quiet-focus", async () => {
    await QuietFocus.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "Button/quiet-focus"
    );
  });

  test("quiet-disabled", async () => {
    await QuietDisabled.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "Button/quiet-disabled"
    );
  });

  test("danger", async () => {
    await Danger.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "Button/danger"
    );
  });

  test("danger-hover", async () => {
    await DangerHover.run();
    const target = page.getByRole("button", { name: "Удалить" });
    try {
      await userEvent.hover(target);
      await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
        "Button/danger-hover"
      );
    } finally {
      await userEvent.unhover(target, { position: { x: 0, y: 0 } });
    }
  });

  test("danger-pressed", async () => {
    await DangerPressed.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "Button/danger-pressed"
    );
  });

  test("danger-focus", async () => {
    await DangerFocus.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "Button/danger-focus"
    );
  });

  test("danger-disabled", async () => {
    await DangerDisabled.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "Button/danger-disabled"
    );
  });

  test("danger-fill", async () => {
    await DangerFill.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "Button/danger-fill"
    );
  });

  test("pill-fill", async () => {
    await PillFill.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "Button/pill-fill"
    );
  });

  test("pill-line", async () => {
    await PillLine.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "Button/pill-line"
    );
  });

  test("pill-quiet", async () => {
    await PillQuiet.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "Button/pill-quiet"
    );
  });
});
