import { composeStories } from "@storybook/react-vite";
import { describe, expect, it } from "vitest";
import { page } from "vitest/browser";

import * as stories from "./message.stories";

const {
  User,
  UserMentions,
  UserAnswers,
  Writing,
  Ready,
  StepsOpen,
  Handoff,
  ErrorState,
  Compact,
  PermissionResult,
  Saving,
  Saved,
  GenerationInfo,
} = composeStories(stories);

describe("Message visual", () => {
  it.each([
    ["user", User],
    ["user-mentions", UserMentions],
    ["user-answers", UserAnswers],
    ["writing", Writing],
    ["ready", Ready],
    ["steps-open", StepsOpen],
    ["handoff", Handoff],
    ["error", ErrorState],
    ["compact", Compact],
    ["permission-result", PermissionResult],
    ["saving", Saving],
    ["saved", Saved],
    ["generation-info", GenerationInfo],
  ] as const)("matches Message/%s", async (shotId, Story) => {
    await Story.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      `Message/${shotId}`
    );
  });
});
