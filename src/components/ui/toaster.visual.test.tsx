import { composeStories } from "@storybook/react-vite";
import { describe, expect, test } from "vitest";
import { page } from "vitest/browser";

import * as stories from "@/components/ui/toaster.stories";

const { ChatCreated, DocumentDeleted } = composeStories(stories);

describe("Toast", () => {
  test("chat-created", async () => {
    await ChatCreated.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "Toast/chat-created"
    );
  });

  test("document-deleted", async () => {
    await DocumentDeleted.run();
    await expect(page.getByTestId("vrt-stage")).toMatchScreenshot(
      "Toast/document-deleted"
    );
  });
});
