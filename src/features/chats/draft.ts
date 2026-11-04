import type { Route } from "next";

import type { ChatTranscript } from "@/features/chats/model";

/**
 * Новый чат: открыт на экране, но в дерево папок пока не попадает. Сохранение
 * в папку появится вместе с кнопкой «Новый чат» в сайдбаре.
 */
export const DRAFT_CHAT_ID = "new";

/** Адрес нового чата с пресетом: «/chats/new?preset=writer». */
export function draftChatHref(presetId: string): Route<`/chats/${string}`> {
  return `/chats/${DRAFT_CHAT_ID}?${new URLSearchParams({ preset: presetId }).toString()}`;
}

/** Пустая переписка: пресет из адреса, источники — вся библиотека. */
export function draftTranscript(presetId: string): ChatTranscript {
  return {
    chatId: DRAFT_CHAT_ID,
    presetId,
    sources: { mode: "library", scopeIds: [], tags: [], sourceIds: [] },
    attachedSourceIds: [],
    messages: [],
  };
}
