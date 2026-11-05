import { Suspense } from "react";

import { ChatPending } from "@/features/chats/components/chat-pending";
import { DraftChatScreen } from "@/features/chats/components/draft-chat-screen";

/** Новый чат; пресет, модель, папка и текст приходят в параметрах адреса. */
export default function NewChatPage() {
  return (
    <Suspense fallback={<ChatPending />}>
      <DraftChatScreen />
    </Suspense>
  );
}
