"use client";

import { useSuspenseQuery } from "@tanstack/react-query";
import { Group, Panel } from "react-resizable-panels";

import { ResizeHandle } from "@/components/ui/resize-handle";
import { chatQueries } from "@/features/chats/api";
import { composerSlot } from "@/features/chats/asks";
import { ChatHeader } from "@/features/chats/components/chat-header";
import { ChatPanel } from "@/features/chats/components/chat-panel";
import { Composer } from "@/features/chats/components/composer";
import { ConfirmationCard } from "@/features/chats/components/confirmation-card";
import { MessageFeed } from "@/features/chats/components/message-feed";
import { QuestionCard } from "@/features/chats/components/question-card";
import type { ChatTranscript } from "@/features/chats/model";
import {
  ChatStoreProvider,
  useChatStore,
} from "@/features/chats/store/chat-store-context";
import { folderQueries } from "@/features/folders/api";
import { useChatName } from "@/features/folders/hooks";
import type { ChatStatus } from "@/features/folders/model";
import { findTopFolder } from "@/features/folders/tree";
import { NO_FOLDER_NAME } from "@/features/home/model";
import type { ModelChoice } from "@/features/models/catalog";
import { presetQueries } from "@/features/presets/api";
import { presetOrDefault } from "@/features/presets/model";
import { cn } from "@/lib/utils";

/** Экран чата с ассистентом: лента, поле ввода и правая панель. */
export function ChatScreen({
  chatId,
  title,
  status,
  statusReason,
}: {
  chatId: string;
  title: string;
  status?: ChatStatus;
  statusReason?: string;
}) {
  const { data: transcript } = useSuspenseQuery(chatQueries.transcript(chatId));
  const { data: tree } = useSuspenseQuery(folderQueries.tree());
  const name = useChatName(chatId, title);
  const folderName = findTopFolder(tree, chatId)?.name ?? NO_FOLDER_NAME;
  return (
    <ChatView
      key={chatId}
      transcript={transcript}
      title={name}
      folderName={folderName}
      status={status}
      statusReason={statusReason}
    />
  );
}

/** Чат по готовой переписке: сохранённой или новой. */
export function ChatView({
  transcript,
  title,
  model,
  folderName,
  status,
  statusReason,
}: {
  transcript: ChatTranscript;
  title: string;
  model?: ModelChoice;
  folderName: string;
  status?: ChatStatus;
  statusReason?: string;
}) {
  const { data: presets } = useSuspenseQuery(presetQueries.list());
  const preset = presetOrDefault(presets, transcript.presetId);

  return (
    <ChatStoreProvider transcript={transcript} preset={preset} model={model}>
      <ChatLayout
        title={title}
        folderName={folderName}
        status={status}
        statusReason={statusReason}
      />
    </ChatStoreProvider>
  );
}

function ChatLayout({
  title,
  folderName,
  status,
  statusReason,
}: {
  title: string;
  folderName: string;
  status?: ChatStatus;
  statusReason?: string;
}) {
  const panelOpen = useChatStore((state) => state.panelOpen);
  const slot = useChatStore((state) => composerSlot(state.asks));
  const waitingForPerson = slot !== "composer";

  return (
    <Group orientation="horizontal" className="h-full">
      <Panel id="chat" minSize={480}>
        <div className="flex h-full min-w-0 flex-col">
          <ChatHeader
            title={title}
            folderName={folderName}
            status={waitingForPerson ? "waiting" : status}
            statusReason={
              slot === "confirm"
                ? "Ждёт вашего решения"
                : slot === "question"
                  ? "Ждёт вашего ответа"
                  : statusReason
            }
          />
          <ChatNotice status={status} statusReason={statusReason} />
          <MessageFeed />
          <ChatComposer />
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

/** Карточка подтверждения или вопроса занимает то же место, что поле ввода. */
function ChatComposer() {
  const slot = useChatStore((state) => composerSlot(state.asks));
  if (slot === "confirm") return <ConfirmationCard />;
  if (slot === "question") return <QuestionCard />;
  return <Composer />;
}

/** Ошибка и ожидание видны в ленте; работающий чат показывает пишущийся ответ. */
function ChatNotice({
  status,
  statusReason,
}: {
  status?: ChatStatus;
  statusReason?: string;
}) {
  if (status !== "error" && status !== "waiting") return null;
  const text =
    statusReason ??
    (status === "error" ? "Ответ не получен." : "Агент ждёт ответа.");
  return (
    <p
      role={status === "error" ? "alert" : "status"}
      className={cn(
        "mx-auto w-full max-w-[720px] px-6 pt-4 text-body",
        status === "error" ? "text-danger-icon" : "text-warning-foreground"
      )}
    >
      {text}
    </p>
  );
}
