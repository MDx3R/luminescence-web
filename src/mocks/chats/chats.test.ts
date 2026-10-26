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

  it("use known presets", () => {
    const presetIds = PRESETS.map((preset) => preset.id);
    for (const transcript of CHAT_TRANSCRIPTS) {
      expect(presetIds).toContain(transcript.presetId);
    }
  });
});
