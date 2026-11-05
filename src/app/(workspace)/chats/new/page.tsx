import { Suspense } from "react";

import { ChatPending } from "@/features/chats/components/chat-pending";
import { DraftChatScreen } from "@/features/chats/components/draft-chat-screen";
import { NO_FOLDER_NAME } from "@/features/home/model";

/** Новый чат; пресет, модель, папка и текст приходят в параметрах адреса. */
export default function NewChatPage() {
  return (
    <Suspense
      fallback={<ChatPending title="Новый чат" folderName={NO_FOLDER_NAME} />}
    >
      <DraftChatScreen />
    </Suspense>
  );
}
