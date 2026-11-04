"use client";

import { useSuspenseQuery } from "@tanstack/react-query";

import { folderQueries } from "@/features/folders/api";
import { listChats } from "@/features/folders/tree";

/**
 * Название чата из дерева папок: переименование в сайдбаре сразу видно
 * в шапке. fallback — название, с которым экран отрисован на сервере.
 */
export function useChatName(chatId: string, fallback: string): string {
  const { data: tree } = useSuspenseQuery(folderQueries.tree());
  return listChats(tree).find((chat) => chat.id === chatId)?.name ?? fallback;
}
