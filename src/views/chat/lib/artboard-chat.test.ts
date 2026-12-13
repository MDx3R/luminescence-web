import { describe, expect, it } from "vitest";

import { chatDetailQueryOptions, type ChatThread } from "@/entities/chat";
import { makeQueryClient } from "@/shared/api/query-client";

import { CONFIRM_FILE_META, resolveArtboardChat } from "./artboard-chat";

async function loadMockChat(chatId: string): Promise<ChatThread> {
  const queryClient = makeQueryClient();
  const chat = await queryClient.fetchQuery(chatDetailQueryOptions(chatId));
  if (!chat) {
    throw new Error(`Mock chat "${chatId}" not found`);
  }
  return chat;
}

describe("resolveArtboardChat", () => {
  it("projects chat-gost-arxiv to ChatDS artboard presentation", async () => {
    const raw = await loadMockChat("chat-gost-arxiv");
    const result = resolveArtboardChat(raw);

    expect(result.chat.title).toBe("Как оформить список литературы");
    expect(result.scopeLabelOverride).toBe("Без папки");
    expect(result.showWorkingBand).toBe(true);
    expect(result.showFileEditsBand).toBe(true);
    expect(result.settingsVariant).toBe("default");
    expect(result.inlineQuotes?.["m-gost-2"]).toContain("Текст : электронный");
    expect(result.orchestratorOverride).toEqual({
      name: "Универсальный",
      role: "Отвечает по источникам и вебу",
      initial: "У",
      tone: "neutral",
    });

    const firstAssistant = result.chat.messages.find(
      (msg) => msg.id === "m-gost-2"
    );
    expect(firstAssistant?.role).toBe("assistant");
    if (firstAssistant?.role === "assistant") {
      expect(firstAssistant.head?.tone).toBe("neutral");
      expect(firstAssistant.head?.meta).toBe("Sonnet 5.5 · 14:02 · 14 с");
      expect(firstAssistant.trace?.meta).toBe("7 шагов · 14,0 с");
      expect(firstAssistant.trace?.steps).toHaveLength(7);
      expect(firstAssistant.citations).toHaveLength(5);
    }
  });

  it("projects chat-ask-review to Ask artboard presentation", async () => {
    const raw = await loadMockChat("chat-ask-review");
    const result = resolveArtboardChat(raw);

    expect(result.chat.title).toBe("Обзор литературы по RAG");
    expect(result.settingsVariant).toBe("default");
    expect(result.orchestratorOverride?.tone).toBe("folder");

    const askAssistant = result.chat.messages.find(
      (msg) => msg.id === "m-ask-2"
    );
    expect(askAssistant?.role).toBe("assistant");
    if (askAssistant?.role === "assistant") {
      expect(askAssistant.head?.name).toBe("Универсальный");
      expect(askAssistant.trace?.meta).toBe("2 шага · 3,1 с");
      expect(askAssistant.ask?.questions).toHaveLength(2);
      expect(askAssistant.ask?.questions[0]?.multi).toBe(false);
      expect(askAssistant.ask?.questions[1]?.multi).toBe(true);
    }
  });

  it("projects chat-confirm-web to Confirm 2-step artboard presentation", async () => {
    const raw = await loadMockChat("chat-confirm-web");
    const result = resolveArtboardChat(raw);

    expect(result.chat.title).toBe("Свежие работы и чистка папки");
    expect(result.settingsVariant).toBe("permissions");
    expect(result.confirmQueue).toHaveLength(2);
    expect(result.confirmQueue?.[0]?.permissionId).toBe("web");
    expect(result.confirmQueue?.[1]?.permissionId).toBe("delete");
    expect(result.confirmQueue?.[1]?.danger).toBe(true);
    expect(CONFIRM_FILE_META["Черновик введения (старый).md"]).toBe(
      "изменён 12 сен"
    );
  });

  it("returns unrelated chats unchanged without artboard overrides", async () => {
    const raw = await loadMockChat("chat-methodology");
    const result = resolveArtboardChat(raw);

    expect(result.chat).toBe(raw);
    expect(result.scopeLabelOverride).toBeUndefined();
    expect(result.confirmQueue).toBeUndefined();
    expect(result.settingsVariant).toBeUndefined();
    expect(result.showWorkingBand).toBeUndefined();
  });
});
