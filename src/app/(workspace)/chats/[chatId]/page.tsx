import {
  type DehydratedState,
  HydrationBoundary,
  dehydrate,
} from "@tanstack/react-query";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { ScreenPlaceholder } from "@/components/screen-placeholder";
import { chatQueries } from "@/features/chats/api";
import { ChatScreen } from "@/features/chats/components/chat-screen";
import { fetchFolderTree } from "@/features/folders/api";
import { listChats } from "@/features/folders/tree";
import { graphQueries } from "@/features/graphs/api";
import { runQueries } from "@/features/runs/api";
import { RunChatScreen } from "@/features/runs/components/run-chat-screen";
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

/** Сценарий запуска и его граф; null — у чата ещё нет демо-сценария. */
async function prefetchRun(chatId: string): Promise<DehydratedState | null> {
  "use cache";
  const queryClient = makeQueryClient();
  const run = await queryClient.fetchQuery(runQueries.chat(chatId));
  if (!run) return null;
  await queryClient.prefetchQuery(graphQueries.detail(run.graph.id));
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
  if (chat.startedFromGraph) {
    const run = await prefetchRun(chatId);
    if (!run) return <ScreenPlaceholder title={chat.name} />;
    return (
      <HydrationBoundary state={run}>
        <Suspense>
          <RunChatScreen chatId={chatId} title={chat.name} />
        </Suspense>
      </HydrationBoundary>
    );
  }

  return (
    <HydrationBoundary state={await prefetchChat(chatId)}>
      <Suspense>
        <ChatScreen chatId={chatId} title={chat.name} />
      </Suspense>
    </HydrationBoundary>
  );
}
