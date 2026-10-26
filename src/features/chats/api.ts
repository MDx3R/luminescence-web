import { queryOptions } from "@tanstack/react-query";

import type { ChatTranscript } from "@/features/chats/model";
import { VOICE_TRANSCRIPT, findTranscript } from "@/mocks/chats";
import { respond } from "@/mocks/respond";

export function fetchChatTranscript(chatId: string): Promise<ChatTranscript> {
  return respond(findTranscript(chatId));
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
