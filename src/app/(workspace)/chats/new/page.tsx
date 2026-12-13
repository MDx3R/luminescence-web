import { Suspense } from "react";

import { ChatPending, DraftChatView } from "@/views/chat";

/** Новый чат; пресет, модель, папка и текст приходят в параметрах адреса. */
export default function NewChatPage() {
  return (
    <Suspense fallback={<ChatPending title="Новый чат" />}>
      <DraftChatView />
    </Suspense>
  );
}
