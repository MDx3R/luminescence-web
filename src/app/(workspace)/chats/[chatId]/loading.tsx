"use client";

import { useParams } from "next/navigation";
import { Suspense } from "react";

import { usePendingChatStore } from "@/entities/chat";
import { ChatPending, ChatView } from "@/views/chat";

export default function ChatLoading() {
  const params = useParams<{ chatId?: string }>();
  const latestPendingChatId = usePendingChatStore(
    (state) => state.latestPendingChatId
  );
  const chatId =
    (typeof params.chatId === "string" ? params.chatId : null) ??
    latestPendingChatId;

  if (!chatId) {
    return <ChatPending />;
  }
  return (
    <Suspense fallback={<ChatPending />}>
      <ChatView chatId={chatId} />
    </Suspense>
  );
}
