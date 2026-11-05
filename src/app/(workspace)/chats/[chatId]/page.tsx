import {
  type DehydratedState,
  HydrationBoundary,
  dehydrate,
} from "@tanstack/react-query";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { chatQueries } from "@/features/chats/api";
import { ChatPending } from "@/features/chats/components/chat-pending";
import { ChatScreen } from "@/features/chats/components/chat-screen";
import { fetchFolderTree } from "@/features/folders/api";
import type { ChatStatus } from "@/features/folders/model";
import { findTopFolder, listChats } from "@/features/folders/tree";
import { NO_FOLDER_NAME } from "@/features/home/model";
import { makeQueryClient } from "@/lib/query-client";

export async function generateStaticParams() {
  const tree = await fetchFolderTree();
  return listChats(tree).map((chat) => ({ chatId: chat.id }));
}

async function prefetchChat(chatId: string): Promise<DehydratedState> {
  "use cache";
  const queryClient = makeQueryClient();
  await queryClient.prefetchQuery(chatQueries.transcript(chatId));
  return dehydrate(queryClient);
}

export default async function ChatPage({
  params,
}: PageProps<"/chats/[chatId]">) {
  const { chatId } = await params;
  const tree = await fetchFolderTree();
  const chat = listChats(tree).find((candidate) => candidate.id === chatId);
  if (!chat) notFound();
  const folderName = findTopFolder(tree, chatId)?.name ?? NO_FOLDER_NAME;

  return (
    <Suspense
      fallback={
        <ChatPending
          title={chat.name}
          folderName={folderName}
          status={chat.status}
          statusReason={chat.statusReason}
        />
      }
    >
      <ReadyChat
        chatId={chatId}
        title={chat.name}
        status={chat.status}
        statusReason={chat.statusReason}
      />
    </Suspense>
  );
}

/** Переписка грузится отдельно, чтобы шапка и поле ввода уже стояли на маршруте. */
async function ReadyChat({
  chatId,
  title,
  status,
  statusReason,
}: {
  chatId: string;
  title: string;
  status?: ChatStatus;
  statusReason?: string;
}) {
  return (
    <HydrationBoundary state={await prefetchChat(chatId)}>
      <ChatScreen
        chatId={chatId}
        title={title}
        status={status}
        statusReason={statusReason}
      />
    </HydrationBoundary>
  );
}
