import { describe, expect, it } from "vitest";

import { presetUsage } from "@/features/presets/usage";
import { CHAT_TRANSCRIPTS } from "@/mocks/chats";

describe("presetUsage", () => {
  it("lists chats started from the preset", () => {
    const usage = presetUsage("writer", CHAT_TRANSCRIPTS);
    expect(usage.chatIds).toEqual(
      CHAT_TRANSCRIPTS.filter((chat) => chat.presetId === "writer").map(
        (chat) => chat.chatId
      )
    );
  });

  it("reports nothing for an unused preset", () => {
    expect(presetUsage("missing", CHAT_TRANSCRIPTS)).toEqual({ chatIds: [] });
  });
});
