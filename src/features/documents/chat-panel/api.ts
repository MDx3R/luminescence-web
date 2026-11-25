import { queryOptions } from "@tanstack/react-query";

import type { PanelThread } from "@/features/documents/chat-panel/model";
import { FOLDER_LEAD_NAME } from "@/features/documents/chat-panel/model";
import type { SourceSelection } from "@/features/sources/model";
import { PANEL_THREADS } from "@/mocks/chat-panel";
import { FOLDER_SETTINGS } from "@/mocks/folders";
import { respond } from "@/mocks/respond";

function emptyThread(chatId: string): PanelThread {
  return {
    chatId,
    title: chatId,
    leadName: FOLDER_LEAD_NAME,
    leadGlyph: "cap",
    participants: [],
    working: false,
    messages: [],
  };
}

export function fetchPanelThread(chatId: string): Promise<PanelThread> {
  const thread = PANEL_THREADS.find((item) => item.chatId === chatId);
  return respond(thread ?? emptyThread(chatId));
}

export function fetchPanelFolderSources(
  folderId: string
): Promise<SourceSelection | null> {
  const settings = FOLDER_SETTINGS.find((item) => item.folderId === folderId);
  return respond(settings?.sources ?? null);
}

export const chatPanelQueries = {
  all: () => ["chat-panel"] as const,
  thread: (chatId: string) =>
    queryOptions({
      queryKey: [...chatPanelQueries.all(), "thread", chatId],
      queryFn: () => fetchPanelThread(chatId),
    }),
  sources: (folderId: string) =>
    queryOptions({
      queryKey: [...chatPanelQueries.all(), "sources", folderId],
      queryFn: () => fetchPanelFolderSources(folderId),
    }),
};
