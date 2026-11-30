import { composeStories } from "@storybook/react-vite";
import { describe, expect, test } from "vitest";
import { page } from "vitest/browser";

import * as stories from "@/features/chats/components/composer.stories";

const {
  IdleHome,
  Recording,
  MentionPanel,
  SourceList,
  WorkingAndEdits,
  TwoWorking,
  ManyAgents,
  ManyAgentsOpen,
  EditsOpen,
  HashField,
  SourceSelected,
  AgentMention,
  Panel,
} = composeStories(stories);

describe("Composer", () => {
  test("idle-home", async () => {
    await IdleHome.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "Composer/idle-home"
    );
  });

  test("recording", async () => {
    await Recording.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "Composer/recording"
    );
  });

  test("mention-panel", async () => {
    await MentionPanel.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "Composer/mention-panel"
    );
  });

  test("source-list", async () => {
    await SourceList.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "Composer/source-list"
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

  test("hash-field", async () => {
    await HashField.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "Composer/hash-field"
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

  test("panel", async () => {
    await Panel.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "Composer/panel"
    );
  });
});
