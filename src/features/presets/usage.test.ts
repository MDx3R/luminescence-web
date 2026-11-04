import { describe, expect, it } from "vitest";

import { presetUsage } from "@/features/presets/usage";
import { CHAT_TRANSCRIPTS } from "@/mocks/chats";
import { COURSEWORK_GRAPH_ID, GRAPHS } from "@/mocks/graphs";

describe("presetUsage", () => {
  it("lists graph agents made from the preset and counts its chats", () => {
    const usage = presetUsage("writer", GRAPHS, CHAT_TRANSCRIPTS);
    expect(usage.agents).toContainEqual(
      expect.objectContaining({ graphId: COURSEWORK_GRAPH_ID })
    );
    expect(usage.chatIds).toEqual(
      CHAT_TRANSCRIPTS.filter((chat) => chat.presetId === "writer").map(
        (chat) => chat.chatId
      )
    );
  });

  it("reports nothing for an unused preset", () => {
    expect(presetUsage("missing", GRAPHS, CHAT_TRANSCRIPTS)).toEqual({
      agents: [],
      chatIds: [],
    });
  });
});
