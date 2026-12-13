import { beforeEach, describe, expect, it } from "vitest";

import {
  DEFAULT_CHAT_DRAFT,
  formatRecordingDuration,
  getChatDraft,
  useComposerStore,
} from "./composer-store";

describe("composer store", () => {
  beforeEach(() => {
    useComposerStore.getState().resetStore();
  });

  it("returns default draft for unknown chat", () => {
    const draft = getChatDraft(useComposerStore.getState().drafts, "chat-1");
    expect(draft).toEqual(DEFAULT_CHAT_DRAFT);
  });

  it("stores independent text and mentions per chat without duplicates", () => {
    const store = useComposerStore.getState();
    store.setText("chat-1", "Проверь ссылки");
    store.setText("chat-2", "Черновик другого чата");

    const sourceMention = {
      kind: "source" as const,
      sourceId: "gost-7-0-100",
      label: "#ГОСТ Р 7.0.100-2018",
    };
    store.addMention("chat-1", sourceMention);
    store.addMention("chat-1", sourceMention);
    store.addMention("chat-1", {
      kind: "agent",
      agentId: "analyst",
      label: "@Аналитик литературы",
    });

    const draft1 = getChatDraft(useComposerStore.getState().drafts, "chat-1");
    const draft2 = getChatDraft(useComposerStore.getState().drafts, "chat-2");

    expect(draft1.text).toBe("Проверь ссылки");
    expect(draft1.mentions).toHaveLength(2);
    expect(draft2.text).toBe("Черновик другого чата");
    expect(draft2.mentions).toHaveLength(0);

    store.removeMention("chat-1", sourceMention);
    expect(
      getChatDraft(useComposerStore.getState().drafts, "chat-1").mentions
    ).toEqual([
      {
        kind: "agent",
        agentId: "analyst",
        label: "@Аналитик литературы",
      },
    ]);
  });

  it("toggles allLibrary scope chip and selected orchestrator agent", () => {
    const store = useComposerStore.getState();
    store.setAllLibrary("chat-1", true);
    store.setSelectedAgentId("chat-1", "supervisor");

    const draft = getChatDraft(useComposerStore.getState().drafts, "chat-1");
    expect(draft.allLibrary).toBe(true);
    expect(draft.selectedAgentId).toBe("supervisor");

    store.setAllLibrary("chat-1", false);
    expect(
      getChatDraft(useComposerStore.getState().drafts, "chat-1").allLibrary
    ).toBe(false);
  });

  it("manages modelOverride inherit vs override with 1-click reset", () => {
    const store = useComposerStore.getState();
    expect(
      getChatDraft(useComposerStore.getState().drafts, "chat-1").modelOverride
    ).toBeNull();

    store.setModelOverride("chat-1", "claude-opus-5-5");
    expect(
      getChatDraft(useComposerStore.getState().drafts, "chat-1").modelOverride
    ).toBe("claude-opus-5-5");

    store.resetModelOverride("chat-1");
    expect(
      getChatDraft(useComposerStore.getState().drafts, "chat-1").modelOverride
    ).toBeNull();
  });

  it("toggles mock voice recording, ticks timer, cancels, and clears draft on send", () => {
    const store = useComposerStore.getState();
    store.setText("chat-1", "Тест");
    store.setAllLibrary("chat-1", true);
    store.setModelOverride("chat-1", "sonnet-5-5");
    store.setActivePicker("chat-1", "agent");

    store.toggleRecording("chat-1");
    expect(
      getChatDraft(useComposerStore.getState().drafts, "chat-1").recording
    ).toEqual({ active: true, elapsedSeconds: 0 });
    expect(
      getChatDraft(useComposerStore.getState().drafts, "chat-1").activePicker
    ).toBe("none");

    store.tickRecording("chat-1");
    store.tickRecording("chat-1");
    expect(
      getChatDraft(useComposerStore.getState().drafts, "chat-1").recording
        .elapsedSeconds
    ).toBe(2);

    store.cancelRecording("chat-1");
    expect(
      getChatDraft(useComposerStore.getState().drafts, "chat-1").recording
    ).toEqual({ active: false, elapsedSeconds: 0 });

    store.clearDraftAfterSend("chat-1");
    const afterSend = getChatDraft(
      useComposerStore.getState().drafts,
      "chat-1"
    );
    expect(afterSend.text).toBe("");
    expect(afterSend.mentions).toEqual([]);
    // Область поиска и переопределение модели сохраняются между сообщениями в чате.
    expect(afterSend.allLibrary).toBe(true);
    expect(afterSend.modelOverride).toBe("sonnet-5-5");
  });

  it("formats recording duration as m:ss", () => {
    expect(formatRecordingDuration(0)).toBe("0:00");
    expect(formatRecordingDuration(7)).toBe("0:07");
    expect(formatRecordingDuration(65)).toBe("1:05");
    expect(formatRecordingDuration(-4)).toBe("0:00");
  });
});
