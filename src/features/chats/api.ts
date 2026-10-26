import { queryOptions } from "@tanstack/react-query";

import type { ChatTranscript } from "@/features/chats/model";
import { CHAT_TRANSCRIPTS, VOICE_TRANSCRIPT } from "@/mocks/chats";
import { PRESETS } from "@/mocks/presets";
import { respond } from "@/mocks/respond";

/** Новый чат: пресет по умолчанию, поиск по всей библиотеке, без сообщений. */
function emptyTranscript(chatId: string): ChatTranscript {
  const preset = PRESETS.find((candidate) => candidate.isDefault);
  if (!preset) throw new Error("Нет пресета по умолчанию");
  return {
    chatId,
    presetId: preset.id,
    sources: { mode: "library", scopeIds: [], tags: [], sourceIds: [] },
    attachedSourceIds: [],
    messages: [],
  };
}

export function fetchChatTranscript(chatId: string): Promise<ChatTranscript> {
  return respond(
    CHAT_TRANSCRIPTS.find((transcript) => transcript.chatId === chatId) ??
      emptyTranscript(chatId)
  );
}

/** Распознаёт записанную речь; в демо всегда одна и та же фраза. */
export function transcribeVoice(): Promise<string> {
  return respond(VOICE_TRANSCRIPT);
}

export const chatQueries = {
  all: () => ["chats"] as const,
  transcript: (chatId: string) =>
    queryOptions({
      queryKey: [...chatQueries.all(), "transcript", chatId],
      queryFn: () => fetchChatTranscript(chatId),
    }),
};
