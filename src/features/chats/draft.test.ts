import { describe, expect, it } from "vitest";

import { draftChatHref, draftTranscript } from "@/features/chats/draft";

describe("draft chat", () => {
  it("puts the preset into the address", () => {
    expect(draftChatHref("writer")).toBe("/chats/new?preset=writer");
  });

  it("starts empty with the whole library as sources", () => {
    expect(draftTranscript("writer")).toMatchObject({
      presetId: "writer",
      sources: { mode: "library" },
      messages: [],
    });
  });
});
