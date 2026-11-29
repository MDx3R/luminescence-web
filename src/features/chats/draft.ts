import type { Route } from "next";

import type { ChatTranscript } from "@/features/chats/model";
import type { ModelChoice } from "@/features/models/catalog";
import type { SourceSelection } from "@/features/sources/model";
import { routes } from "@/lib/routes";
import { mockAssistantReply } from "@/mocks/chats/reply";

/**
 * Черновик с главной: открыт на экране и в дерево папок не попадает.
 * «+» раздела «Чаты» этот адрес не открывает — он вставляет строку в панели.
 * Папка с главной только подставляет источники из настроек папки.
 */
export const DRAFT_CHAT_ID = "new";

const LIBRARY_SOURCES: SourceSelection = {
  mode: "library",
  scopeIds: [],
  tags: [],
  sourceIds: [],
};

/** Адрес нового чата: «/chats/new?preset=writer». */
export function draftChatHref(
  presetId: string,
  options?: { model?: ModelChoice; text?: string; folderId?: string }
): Route<`/chats/${string}`> {
  const params = new URLSearchParams({ preset: presetId });
  if (options?.model) params.set("model", options.model);
  if (options?.folderId) params.set("folder", options.folderId);
  if (options?.text) params.set("text", options.text);
  return `${routes.chat(DRAFT_CHAT_ID)}?${params.toString()}` as Route<`/chats/${string}`>;
}

/**
 * Переписка нового чата. Без текста она пустая; с текстом — вопрос и
 * демо-ответ. Источники — вся библиотека или выбор папки, если он передан.
 */
export function draftTranscript(
  presetId: string,
  options?: { text?: string; sources?: SourceSelection; model?: ModelChoice }
): ChatTranscript {
  const text = options?.text?.trim() ?? "";
  return {
    chatId: DRAFT_CHAT_ID,
    presetId,
    sources: options?.sources ?? LIBRARY_SOURCES,
    attachedSourceIds: [],
    messages: text
      ? [
          { role: "user", id: "opening", text },
          mockAssistantReply(text, {
            id: "opening-reply",
            modelChoice: options?.model ?? "auto",
          }),
        ]
      : [],
  };
}
