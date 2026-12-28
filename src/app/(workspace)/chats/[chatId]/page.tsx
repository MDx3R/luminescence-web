import {
  type DehydratedState,
  HydrationBoundary,
  dehydrate,
} from "@tanstack/react-query";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { chatDetailQueryOptions, chatsListQueryOptions } from "@/entities/chat";
import { folderTreeQueryOptions } from "@/entities/folder";
import { isApiEnabled } from "@/shared/api/config";
import { makeQueryClient } from "@/shared/api/query-client";
import { ChatView } from "@/views/chat";

import ChatLoading from "./loading";

export async function generateStaticParams() {
  if (isApiEnabled()) return [{ chatId: "__placeholder__" }];
  const queryClient = makeQueryClient();
  const chats = await queryClient.fetchQuery(chatsListQueryOptions());
  return chats.map((chat) => ({ chatId: chat.id }));
}

async function prefetchChat(
  chatId: string
): Promise<{ found: boolean; state: DehydratedState }> {
  "use cache";
  if (isApiEnabled()) {
    // В режиме Luminary Bearer-токен хранится на клиенте; данные загружаются клиентским QueryClient.
    return { found: true, state: dehydrate(makeQueryClient()) };
  }
  const queryClient = makeQueryClient();
  const chat = await queryClient.fetchQuery(chatDetailQueryOptions(chatId));
  if (!chat) {
    // Чат мог быть создан на клиенте в текущей сессии — не перетираем клиентский кэш.
    return { found: false, state: dehydrate(makeQueryClient()) };
  }
  await queryClient.prefetchQuery(folderTreeQueryOptions());
  return {
    found: true,
    state: dehydrate(queryClient),
  };
}

function isClientCreatedChatId(chatId: string): boolean {
  return /^chat-(?:(?:home|folder|agent|src|side|panel|pending)-)?\d+(?:-\d+)?$/.test(
    chatId
  );
}

async function ChatPageContent({
  params,
}: {
  params: Promise<{ chatId: string }>;
}) {
  const { chatId } = await params;
  const result = await prefetchChat(chatId);
  if (!result.found && !isClientCreatedChatId(chatId)) notFound();

  return (
    <HydrationBoundary state={result.state}>
      <ChatView chatId={chatId} />
    </HydrationBoundary>
  );
}

export default function ChatPage({ params }: PageProps<"/chats/[chatId]">) {
  return (
    <Suspense fallback={<ChatLoading />}>
      <ChatPageContent params={params} />
    </Suspense>
  );
}
