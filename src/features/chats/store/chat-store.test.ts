import { describe, expect, it } from "vitest";

import { createChatStore } from "@/features/chats/store/chat-store";
import { CHAT_TRANSCRIPTS } from "@/mocks/chats";
import { PRESETS } from "@/mocks/presets";

const transcript = CHAT_TRANSCRIPTS[0]!;
const universal = PRESETS.find((preset) => preset.id === transcript.presetId)!;
const methodologist = PRESETS.find((preset) => preset.id === "methodologist")!;

describe("chat store", () => {
  it("keeps settings closed and remembers the first answer", () => {
    const state = createChatStore(transcript, universal).getState();
    expect(state.panelOpen).toBe(false);
    expect(state.mapMessageId).toBe("a1");
  });

  it("sends a trimmed draft and ignores an empty one", () => {
    const store = createChatStore(transcript, universal);
    const count = store.getState().messages.length;
    store.getState().send();
    expect(store.getState().messages).toHaveLength(count);

    store.getState().setDraft("  Нужен ли DOI?  ");
    store.getState().send();
    const added = store.getState().messages.slice(count);
    expect(added[0]).toMatchObject({ role: "user", text: "Нужен ли DOI?" });
    expect(added[1]).toMatchObject({
      role: "assistant",
      status: "done",
      modelChoice: "auto",
    });
    expect(store.getState().draft).toBe("");
  });

  it("appends to the draft without touching what the user typed", () => {
    const store = createChatStore(transcript, universal);
    store.getState().appendToDraft("Как оформить DOI?");
    expect(store.getState().draft).toBe("Как оформить DOI?");

    store.getState().setDraft("Вопрос:  ");
    store.getState().appendToDraft("какой ГОСТ?");
    expect(store.getState().draft).toBe("Вопрос:  какой ГОСТ?");

    store.getState().setDraft("Вопрос:");
    store.getState().appendToDraft("какой ГОСТ?");
    expect(store.getState().draft).toBe("Вопрос: какой ГОСТ?");
  });

  it("starts from the model chosen on the home screen", () => {
    expect(
      createChatStore(transcript, universal, "haiku-5.5").getState().assistant
        .model
    ).toBe("haiku-5.5");
  });

  it("resets the model and tools when a preset is applied", () => {
    const store = createChatStore(transcript, universal);
    store.getState().updateAssistant({ model: "haiku-5.5", name: "Мой" });
    store.getState().toggleTool("web_search");
    expect(store.getState().assistant.disabledTools).toEqual(["web_search"]);

    store.getState().applyPreset(methodologist);
    expect(store.getState().assistant).toMatchObject({
      presetId: "methodologist",
      name: "Методолог",
      model: "opus-5.5",
      disabledTools: [],
    });
  });

  it("keeps the custom selection while searching the whole library", () => {
    const store = createChatStore(transcript, universal);
    store.getState().setSourceMode("custom");
    store.getState().toggleSelectionItem({ kind: "tag", tag: "препринт" });
    store.getState().setSourceMode("library");
    expect(store.getState().sources.tags).toContain("препринт");

    store.getState().toggleSelectionItem({ kind: "tag", tag: "препринт" });
    expect(store.getState().sources.tags).not.toContain("препринт");
  });

  it("opens the map for an answer", () => {
    const store = createChatStore(transcript, universal);
    store.getState().setPanelTab("assistant");
    store.getState().togglePanel();
    store.getState().showOnMap("a2");
    expect(store.getState()).toMatchObject({
      mapMessageId: "a2",
      panelOpen: true,
      panelTab: "map",
    });
  });
});
