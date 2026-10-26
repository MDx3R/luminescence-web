"use client";

import { useEffect, useRef } from "react";

import { AssistantMessageView } from "@/features/chats/components/assistant-message";
import { UserMessageBubble } from "@/features/chats/components/user-message";
import { useChatStore } from "@/features/chats/store/chat-store-context";

/**
 * Лента сообщений. У последнего готового ответа сведения о генерации
 * раскрыты сразу; новое сообщение прокручивает ленту вниз.
 */
export function MessageFeed() {
  const messages = useChatStore((state) => state.messages);
  const endRef = useRef<HTMLDivElement>(null);
  const lastFinishedId = messages.findLast(
    (message) => message.role === "assistant" && message.status === "done"
  )?.id;

  // Новое сообщение всегда прокручивает ленту вниз, даже если пользователь
  // читал выше: в демо сообщения появляются только после его же действия.
  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "end" });
  }, [messages.length]);

  return (
    <div className="min-h-0 flex-1 overflow-y-auto">
      {messages.length === 0 ? (
        <p className="mx-auto max-w-[720px] px-6 pt-24 text-center text-ui text-subtle-foreground">
          Спросите что-нибудь: ассистент ответит по вашим источникам и покажет,
          как искал ответ.
        </p>
      ) : (
        <div className="mx-auto flex max-w-[720px] flex-col gap-[22px] px-6 pt-6 pb-4">
          {messages.map((message) =>
            message.role === "user" ? (
              <UserMessageBubble key={message.id} message={message} />
            ) : (
              <AssistantMessageView
                key={message.id}
                message={message}
                defaultInfoOpen={message.id === lastFinishedId}
              />
            )
          )}
          <div ref={endRef} />
        </div>
      )}
    </div>
  );
}
