import { Suspense } from "react";

import { DraftChatScreen } from "@/features/chats/components/draft-chat-screen";

/** Новый чат; пресет, модель, папка и текст приходят в параметрах адреса. */
export default function NewChatPage() {
  return (
    <Suspense>
      <DraftChatScreen />
    </Suspense>
  );
}
