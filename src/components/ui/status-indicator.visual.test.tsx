import { composeStories } from "@storybook/react-vite";
import { describe, expect, test } from "vitest";
import { page } from "vitest/browser";

import * as stories from "@/components/ui/status-indicator.stories";

const { Waiting, Error, Running, New, Paused, Done, Time, TimeInRow } =
  composeStories(stories);

describe("StatusIndicator", () => {
  test("waiting", async () => {
    await Waiting.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "StatusIndicator/waiting"
    );
  });

  test("error", async () => {
    await Error.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "StatusIndicator/error"
    );
  });

  test("working", async () => {
    await Running.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "StatusIndicator/working"
    );
  });

  test("new", async () => {
    await New.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "StatusIndicator/new"
    );
  });

  test("paused", async () => {
    await Paused.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "StatusIndicator/paused"
    );
  });

  test("done", async () => {
    await Done.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "StatusIndicator/done"
    );
  });

  test("time", async () => {
    await Time.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "StatusIndicator/time"
    );
  });

  test("time-in-row", async () => {
    await TimeInRow.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "StatusIndicator/time-in-row"
    );
  });
});
