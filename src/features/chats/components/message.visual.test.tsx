import { composeStories } from "@storybook/react-vite";
import { describe, expect, test } from "vitest";
import { page } from "vitest/browser";

import * as stories from "@/features/chats/components/message.stories";

const {
  User,
  Writing,
  QuestionResult,
  PermissionResult,
  Next,
  Saving,
  Saved,
  ErrorState,
  Ready,
  StepIcons,
  StepsOpen,
  Generation,
  PanelUser,
  PanelAssistant,
  HandoffResult,
  Mentions,
} = composeStories(stories);

describe("Message", () => {
  test("user", async () => {
    await User.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "Message/user"
    );
  });

  test("writing", async () => {
    await Writing.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "Message/writing"
    );
  });

  test("question-result", async () => {
    await QuestionResult.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "Message/question-result"
    );
  });

  test("permission-result", async () => {
    await PermissionResult.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "Message/permission-result"
    );
  });

  test("next", async () => {
    await Next.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "Message/next"
    );
  });

  test("saving", async () => {
    await Saving.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "Message/saving"
    );
  });

  test("saved", async () => {
    await Saved.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "Message/saved"
    );
  });

  test("error", async () => {
    await ErrorState.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "Message/error"
    );
  });

  test("ready", async () => {
    await Ready.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "Message/ready"
    );
  });

  test("step-icons", async () => {
    await StepIcons.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "Message/step-icons"
    );
  });

  test("steps-open", async () => {
    await StepsOpen.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "Message/steps-open"
    );
  });

  test("generation", async () => {
    await Generation.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "Message/generation"
    );
  });

  test("panel-user", async () => {
    await PanelUser.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "Message/panel-user"
    );
  });

  test("panel-assistant", async () => {
    await PanelAssistant.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "Message/panel-assistant"
    );
  });

  test("handoff-result", async () => {
    await HandoffResult.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "Message/handoff-result"
    );
  });

  test("mentions", async () => {
    await Mentions.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "Message/mentions"
    );
  });
});
