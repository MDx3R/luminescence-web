import { composeStories } from "@storybook/react-vite";
import { describe, expect, test } from "vitest";
import { page } from "vitest/browser";

import * as stories from "./composer.stories";

const {
  Default,
  Home,
  Compact,
  Recording,
  WorkingAndEdits,
  TwoWorking,
  ManyAgents,
  ManyAgentsOpen,
  EditsOpen,
  SourceSelected,
  AgentMention,
  WithAttachments,
} = composeStories(stories);

describe("Composer", () => {
  test("default", async () => {
    await Default.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "Composer/default"
    );
  });

  test("home", async () => {
    await Home.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "Composer/home"
    );
  });

  test("compact", async () => {
    await Compact.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "Composer/compact"
    );
  });

  test("recording", async () => {
    await Recording.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "Composer/recording"
    );
  });

  test("working-and-edits", async () => {
    await WorkingAndEdits.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "Composer/working-and-edits"
    );
  });

  test("two-working", async () => {
    await TwoWorking.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "Composer/two-working"
    );
  });

  test("many-agents", async () => {
    await ManyAgents.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "Composer/many-agents"
    );
  });

  test("many-agents-open", async () => {
    await ManyAgentsOpen.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "Composer/many-agents-open"
    );
  });

  test("edits-open", async () => {
    await EditsOpen.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "Composer/edits-open"
    );
  });

  test("source-selected", async () => {
    await SourceSelected.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "Composer/source-selected"
    );
  });

  test("agent-mention", async () => {
    await AgentMention.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "Composer/agent-mention"
    );
  });

  test("with-attachments", async () => {
    await WithAttachments.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "Composer/with-attachments"
    );
  });
});
