import { queryOptions } from "@tanstack/react-query";

import type { RunChat } from "@/features/runs/model";
import { respond } from "@/mocks/respond";
import { RUN_CHATS, RUN_VOICE_TRANSCRIPTS } from "@/mocks/runs";

/** Сценарий чата запуска; null — для чата ещё нет демо-сценария. */
export function fetchRunChat(chatId: string): Promise<RunChat | null> {
  return respond(RUN_CHATS.find((run) => run.chatId === chatId) ?? null);
}

/** Распознаёт записанную речь; в демо у каждого чата своя фраза. */
export function transcribeRunVoice(chatId: string): Promise<string> {
  return respond(RUN_VOICE_TRANSCRIPTS[chatId] ?? "");
}

export const runQueries = {
  all: () => ["runs"] as const,
  chat: (chatId: string) =>
    queryOptions({
      queryKey: [...runQueries.all(), "chat", chatId],
      queryFn: () => fetchRunChat(chatId),
    }),
};
