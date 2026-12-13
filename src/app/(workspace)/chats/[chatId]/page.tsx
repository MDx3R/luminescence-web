import {
  type DehydratedState,
  HydrationBoundary,
  dehydrate,
} from "@tanstack/react-query";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { chatDetailQueryOptions, chatsListQueryOptions } from "@/entities/chat";
import { folderTreeQueryOptions } from "@/entities/folder";
import { makeQueryClient } from "@/shared/api/query-client";
import { ChatPending, ChatView } from "@/views/chat";

export async function generateStaticParams() {
  const queryClient = makeQueryClient();
  const chats = await queryClient.fetchQuery(chatsListQueryOptions());
  return chats.map((chat) => ({ chatId: chat.id }));
}

async function prefetchChat(
  chatId: string
): Promise<{ found: boolean; state: DehydratedState }> {
  "use cache";
  const queryClient = makeQueryClient();
  const [chat] = await Promise.all([
    queryClient.fetchQuery(chatDetailQueryOptions(chatId)),
    queryClient.prefetchQuery(folderTreeQueryOptions()),
  ]);
  return {
    found: chat !== null,
    state: dehydrate(queryClient),
  };
}

export default async function ChatPage({
  params,
}: PageProps<"/chats/[chatId]">) {
  const { chatId } = await params;
  const result = await prefetchChat(chatId);
  if (!result.found) notFound();

  return (
    <HydrationBoundary state={result.state}>
      <Suspense fallback={<ChatPending />}>
        <ChatView chatId={chatId} />
      </Suspense>
    </HydrationBoundary>
  );
}
