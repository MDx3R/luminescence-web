import { describe, expect, it } from "vitest";

import {
  createDocumentStore,
  selectChatSettings,
} from "@/features/documents/store/document-store";
import {
  createSourceStore,
  selectDirty,
} from "@/features/documents/store/source-store";

describe("document store", () => {
  it("starts a separate chat for every new chat", () => {
    const store = createDocumentStore({ chatId: null });
    store.getState().sendToChat("Первый вопрос");
    const first = store.getState().chatId;
    store.getState().selectChat(null);
    store.getState().sendToChat("Второй вопрос");
    const { chatId, localChats, sent } = store.getState();

    expect(chatId).not.toBe(first);
    expect(localChats.map((chat) => chat.title)).toEqual([
      "Первый вопрос",
      "Второй вопрос",
    ]);
    expect(sent[chatId ?? ""]?.[0]).toMatchObject({ text: "Второй вопрос" });
  });

  it("moves the new chat's assistant to the chat it starts", () => {
    const store = createDocumentStore({ chatId: null });
    store.getState().setChatPreset("translator");
    store.getState().sendToChat("Вопрос");

    expect(selectChatSettings(store.getState()).presetId).toBe("translator");
    store.getState().selectChat(null);
    expect(selectChatSettings(store.getState()).presetId).toBeNull();
  });
});

describe("source store", () => {
  it("records the version that took in a pending chat edit", () => {
    const store = createSourceStore([]);
    store.getState().setChatEdit("pending");
    expect(selectDirty(store.getState())).toBe(true);

    store.getState().saveVersion("2026-10-26T12:00:00+03:00");
    store.getState().setChatEdit("saved");
    expect(store.getState().chatEditSavedIn).toBe(1);
    expect(selectDirty(store.getState())).toBe(false);
  });
});
