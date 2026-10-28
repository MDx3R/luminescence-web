"use client";

import { useSuspenseQuery } from "@tanstack/react-query";
import { Group, Panel } from "react-resizable-panels";

import { ResizeHandle } from "@/components/ui/resize-handle";
import { chatQueries } from "@/features/chats/api";
import { ChatHeader } from "@/features/chats/components/chat-header";
import { ChatPanel } from "@/features/chats/components/chat-panel";
import { Composer } from "@/features/chats/components/composer";
import { MessageFeed } from "@/features/chats/components/message-feed";
import type { ChatTranscript } from "@/features/chats/model";
import {
  ChatStoreProvider,
  useChatStore,
} from "@/features/chats/store/chat-store-context";
import { useChatName } from "@/features/folders/hooks";
import { presetQueries } from "@/features/presets/api";

/** Экран чата с ассистентом: лента, поле ввода и правая панель. */
export function ChatScreen({
  chatId,
  title,
}: {
  chatId: string;
  title: string;
}) {
  const { data: transcript } = useSuspenseQuery(chatQueries.transcript(chatId));
  const name = useChatName(chatId, title);
  return <ChatView key={chatId} transcript={transcript} title={name} />;
}

/** Чат по готовой переписке: сохранённой или новой. */
export function ChatView({
  transcript,
  title,
}: {
  transcript: ChatTranscript;
  title: string;
}) {
  const { data: presets } = useSuspenseQuery(presetQueries.list());
  // Пресет чата могли удалить: тогда ассистент начинается с пресета по умолчанию.
  const preset =
    presets.find((candidate) => candidate.id === transcript.presetId) ??
    presets.find((candidate) => candidate.isDefault);
  if (!preset) throw new Error("Нет пресета по умолчанию");

  return (
    <ChatStoreProvider transcript={transcript} preset={preset}>
      <ChatLayout title={title} />
    </ChatStoreProvider>
  );
}

function ChatLayout({ title }: { title: string }) {
  const panelOpen = useChatStore((state) => state.panelOpen);

  return (
    <Group orientation="horizontal" className="h-full">
      <Panel id="chat" minSize={480}>
        <div className="flex h-full min-w-0 flex-col">
          <ChatHeader title={title} />
          <MessageFeed />
          <Composer />
        </div>
      </Panel>
      {panelOpen && <ResizeHandle />}
      {panelOpen && (
        <Panel
          id="chat-panel"
          defaultSize={360}
          minSize={320}
          maxSize={440}
          groupResizeBehavior="preserve-pixel-size"
        >
          <ChatPanel />
        </Panel>
      )}
    </Group>
  );
}
