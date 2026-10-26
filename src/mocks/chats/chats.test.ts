import { describe, expect, it } from "vitest";

import { listChats } from "@/features/folders/tree";
import { CHAT_TRANSCRIPTS } from "@/mocks/chats";
import { FOLDER_TREE } from "@/mocks/folders";
import { PRESETS } from "@/mocks/presets";

describe("demo chats", () => {
  it("give every assistant chat in the tree a transcript", () => {
    const assistantChats = listChats(FOLDER_TREE).filter(
      (chat) => !chat.startedFromGraph
    );
    const withTranscript = new Set(CHAT_TRANSCRIPTS.map((t) => t.chatId));
    expect(
      assistantChats.filter((chat) => !withTranscript.has(chat.id))
    ).toEqual([]);
  });

  it("use known presets and cite only found sources", () => {
    for (const transcript of CHAT_TRANSCRIPTS) {
      expect(PRESETS.map((preset) => preset.id)).toContain(
        transcript.presetId
      );
      for (const message of transcript.messages) {
        if (message.role !== "assistant") continue;
        const cited = message.blocks.flatMap((block) =>
          block.kind === "paragraph"
            ? block.content.flatMap((part) =>
                typeof part === "string" ? [] : [part.citation]
              )
            : []
        );
        const numbered = message.hits.flatMap((hit) =>
          hit.citation === undefined ? [] : [hit.citation]
        );
        expect(new Set(cited)).toEqual(new Set(numbered));
      }
    }
  });
});
