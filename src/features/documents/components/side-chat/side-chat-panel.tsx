"use client";

import { useSuspenseQuery } from "@tanstack/react-query";
import { Suspense, useEffect, useRef } from "react";

import { EntityAvatar } from "@/components/ui/entity-avatar";
import { Spinner } from "@/components/ui/spinner";
import { chatQueries } from "@/features/chats/api";
import type { ChatMessage } from "@/features/chats/model";
import { ChatSwitcher } from "@/features/documents/components/side-chat/chat-switcher";
import type { SideChatConfig } from "@/features/documents/components/side-chat/model";
import { SideComposer } from "@/features/documents/components/side-chat/side-composer";
import { SideMessage } from "@/features/documents/components/side-chat/side-message";
import {
  useChatAssistant,
  useSideChats,
} from "@/features/documents/components/side-chat/use-side-chat";
import { useDocumentStore } from "@/features/documents/store/document-store-context";

/** Нет сообщений, которые отправлены из панели. */
const NO_MESSAGES: ChatMessage[] = [];

/**
 * Чат рядом с документом: любой чат из списка или новый. Вопросы
 * по фрагменту текста приходят сюда цитатой.
 */
export function SideChatPanel({
  label,
  config,
}: {
  label: string;
  config: SideChatConfig;
}) {
  const chatId = useDocumentStore((state) => state.chatId);
  const isLocal = useDocumentStore((state) =>
    state.localChats.some((chat) => chat.id === state.chatId)
  );
  const chats = useSideChats(config);
  const title = chats.find((chat) => chat.id === chatId)?.title ?? null;

  return (
    <aside
      aria-label={label}
      className="flex h-full min-w-0 flex-col bg-background"
    >
      <ChatSwitcher
        caption={config.caption}
        chats={chats}
        title={title}
        savedChatId={isLocal ? null : chatId}
      />
      {chatId === null ? (
        <EmptyChat config={config} />
      ) : isLocal ? (
        <LocalChat chatId={chatId} config={config} />
      ) : (
        <Suspense
          fallback={
            <div className="flex flex-1 items-center justify-center">
              <Spinner label="Загружается чат" className="size-4 text-accent" />
            </div>
          }
        >
          <SavedChat key={chatId} chatId={chatId} config={config} />
        </Suspense>
      )}
    </aside>
  );
}

/** Чат, начатый в панели: только отправленные из неё сообщения. */
function LocalChat({
  chatId,
  config,
}: {
  chatId: string;
  config: SideChatConfig;
}) {
  const sent = useDocumentStore((state) => state.sent[chatId] ?? NO_MESSAGES);
  return <ChatBody messages={sent} config={config} />;
}

function SavedChat({
  chatId,
  config,
}: {
  chatId: string;
  config: SideChatConfig;
}) {
  const { data: transcript } = useSuspenseQuery(chatQueries.transcript(chatId));
  const sent = useDocumentStore((state) => state.sent[chatId] ?? NO_MESSAGES);

  return (
    <ChatBody
      messages={[...transcript.messages, ...sent]}
      chatPresetId={transcript.presetId}
      config={config}
    />
  );
}

function ChatBody({
  messages,
  chatPresetId,
  config,
}: {
  messages: ChatMessage[];
  /** Ассистент, с которым чат начат. */
  chatPresetId?: string;
  config: SideChatConfig;
}) {
  const assistant = useChatAssistant(config, chatPresetId);
  const feedRef = useRef<HTMLDivElement>(null);

  // Новое сообщение видно сразу: лента прокручивается к концу.
  useEffect(() => {
    const feed = feedRef.current;
    if (feed) feed.scrollTop = feed.scrollHeight;
  }, [messages.length]);

  return (
    <>
      <div
        ref={feedRef}
        className="flex min-h-0 flex-1 flex-col gap-3.5 overflow-y-auto px-4 pt-4 pb-3"
      >
        {messages.map((message) => (
          <SideMessage
            key={message.id}
            message={message}
            assistant={assistant}
            config={config}
          />
        ))}
      </div>
      <SideComposer assistant={assistant} config={config} hasChat />
    </>
  );
}

/** Пустая панель: кто ответит и что новый чат появится после первого сообщения. */
function EmptyChat({ config }: { config: SideChatConfig }) {
  const assistant = useChatAssistant(config);
  const { preset } = assistant;
  const isDefault = preset.id === config.defaultAssistant.preset.id;

  return (
    <>
      <div className="flex min-h-0 flex-1 flex-col items-center justify-center gap-2 px-4 text-center text-ui text-muted-foreground">
        <EntityAvatar
          size="xl"
          initial={preset.initial}
          color={preset.avatar.color}
          tint={preset.avatar.tint}
          className="size-9 rounded-[9px] text-[15px]"
        />
        <span className="text-title font-semibold text-foreground">
          {preset.name}
        </span>
        <span className="text-meta text-subtle-foreground">
          {assistant.note ??
            (isDefault ? config.emptyNote : "Выбран для этого чата")}
        </span>
        <span className="mt-1 max-w-[240px]">{config.emptyHint}</span>
      </div>
      <SideComposer assistant={assistant} config={config} hasChat={false} />
    </>
  );
}
