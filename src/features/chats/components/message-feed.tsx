"use client";

import { useEffect, useRef } from "react";

import { confirmationEpilogue } from "@/features/chats/asks";
import { AssistantMessageView } from "@/features/chats/components/assistant-message";
import { ConfirmationDecisions } from "@/features/chats/components/confirmation-card";
import { UserMessageBubble } from "@/features/chats/components/user-message";
import { useChatStore } from "@/features/chats/store/chat-store-context";

/**
 * Лента сообщений. Сведения о генерации свёрнуты, пока пользователь их не
 * откроет; новое сообщение прокручивает ленту вниз.
 */
export function MessageFeed() {
  const messages = useChatStore((state) => state.messages);
  const asks = useChatStore((state) => state.asks);
  const decisions = asks.decisions;
  const epilogue = confirmationEpilogue(asks);
  const editQuestion = useChatStore((state) => state.editQuestion);
  const hasAsks = asks.questions.length > 0 || asks.confirmations.length > 0;
  const feedRef = useRef<HTMLDivElement>(null);

  // Новое сообщение всегда прокручивает ленту вниз, даже если пользователь
  // читал выше: в демо сообщения появляются только после его же действия.
  useEffect(() => {
    const el = feedRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages.length]);

  return (
    <div
      ref={feedRef}
      className={
        hasAsks
          ? "min-h-0 flex-1 overflow-y-auto"
          : "min-h-0 flex-1 overflow-y-auto [scrollbar-gutter:stable]"
      }
    >
      {messages.length === 0 ? (
        <p className="mx-auto max-w-[720px] px-6 pt-24 text-center text-ui text-subtle">
          Спросите что-нибудь: ассистент ответит по вашим источникам и покажет,
          как искал ответ.
        </p>
      ) : (
        <div className="mx-auto flex max-w-[768px] flex-col gap-8 px-6 pt-[17px] pb-6">
          {messages.map((message, index) =>
            message.role === "user" ? (
              <div
                key={message.id}
                className={
                  message.asks
                    ? "contents"
                    : "flex flex-col [&>*]:max-w-[calc(80%+var(--space-8))]!"
                }
              >
                <UserMessageBubble
                  message={message}
                  onEditAsk={message.asks ? editQuestion : undefined}
                />
              </div>
            ) : (
              <div key={message.id} className="flex flex-col gap-3">
                <AssistantMessageView
                  message={message}
                  reasoningTail={
                    index === messages.length - 1 ? epilogue.reasoning : null
                  }
                />
                {index === messages.length - 1 && decisions.length > 0 && (
                  <ConfirmationDecisions
                    decisions={decisions}
                    middle={epilogue.middle}
                    closing={epilogue.closing}
                  />
                )}
              </div>
            )
          )}
        </div>
      )}
    </div>
  );
}
