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
import { listChats } from "@/features/folders/tree";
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
  const chat = listChats(await fetchFolderTree()).find(
    (candidate) => candidate.id === chatId
  );
  if (!chat) notFound();

  return (
    <HydrationBoundary state={await prefetchChat(chatId)}>
      <Suspense fallback={<ChatPending />}>
        <ChatScreen
          chatId={chatId}
          title={chat.name}
          status={chat.status}
          statusReason={chat.statusReason}
        />
      </Suspense>
    </HydrationBoundary>
  );
}
