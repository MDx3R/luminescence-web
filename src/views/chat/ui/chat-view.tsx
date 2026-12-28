"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";

import {
  chatDetailQueryOptions,
  chatsListQueryOptions,
  usePendingChatStore,
} from "@/entities/chat";
import { findFolder, folderTreeQueryOptions } from "@/entities/folder";
import { routes } from "@/shared/config/routes";
import { cn } from "@/shared/lib/utils";
import { buttonVariants } from "@/shared/ui/button";
import {
  CONFIRM_FILE_META,
  resolveArtboardChat,
} from "@/views/chat/lib/artboard-chat";
import { ChatThread } from "@/widgets/chat-thread";
import { useWorkspaceSidebarState } from "@/widgets/workspace-shell";

import { ChatPending } from "./chat-pending";

const NO_FOLDER_LABEL = "Без папки";

export interface ChatViewProps {
  chatId: string;
  defaultSettingsOpen?: boolean;
  className?: string;
}

/** Экран существующего чата (ChatDS / Ask / Confirm): связывает кэш чата и сайдбар с виджетом ChatThread. */
export function ChatView({
  chatId,
  defaultSettingsOpen,
  className,
}: ChatViewProps) {
  const { sidebarOpen, toggleSidebar } = useWorkspaceSidebarState();
  const resolvedChatId = usePendingChatStore(
    (state) => state.resolvedIds[chatId]
  );
  const effectiveChatId = resolvedChatId ?? chatId;
  const hasActiveStream = usePendingChatStore((state) =>
    Boolean(state.activeStreams[effectiveChatId])
  );

  const { data: chat, isPending } = useQuery({
    ...chatDetailQueryOptions(effectiveChatId),
    ...(hasActiveStream
      ? {
          staleTime: Number.POSITIVE_INFINITY,
          refetchOnMount: false,
          refetchOnWindowFocus: false,
        }
      : {}),
  });
  const { data: chatsList = [] } = useQuery(chatsListQueryOptions());
  const { data: folderTree } = useQuery(folderTreeQueryOptions());

  if (isPending) {
    const summary = chatsList.find((item) => item.id === effectiveChatId);
    const pendingScope =
      summary?.folderId && folderTree
        ? (findFolder(folderTree, summary.folderId)?.name ?? NO_FOLDER_LABEL)
        : NO_FOLDER_LABEL;
    return (
      <ChatPending
        title={summary?.title}
        scopeLabel={pendingScope}
        status={summary?.status}
        className={className}
      />
    );
  }

  if (!chat) {
    return (
      <main
        aria-label="Чат не найден"
        className={cn(
          "flex min-h-0 flex-1 flex-col items-center justify-center gap-[var(--space-3)] bg-bg px-[var(--space-6)] text-center",
          className
        )}
      >
        <h1 className="m-0 text-[length:var(--text-lg)] leading-[var(--leading-snug)] font-semibold text-ink">
          Чат не найден
        </h1>
        <p className="m-0 max-w-[var(--popover-w)] text-[length:var(--text-sm)] leading-[var(--leading-normal)] text-subtle">
          Возможно, он был удалён или ссылка устарела.
        </p>
        <Link
          href={routes.home}
          className={cn(
            buttonVariants({ variant: "primary", size: "md" }),
            "no-underline"
          )}
        >
          Вернуться на главную
        </Link>
      </main>
    );
  }

  const presentation = resolveArtboardChat(chat);
  const resolvedScopeLabel =
    presentation.scopeLabelOverride ??
    (chat.folderId && folderTree
      ? (findFolder(folderTree, chat.folderId)?.name ?? NO_FOLDER_LABEL)
      : NO_FOLDER_LABEL);

  const initialSettingsOpen = defaultSettingsOpen ?? false;

  return (
    <ChatThread
      chat={presentation.chat}
      scopeLabel={resolvedScopeLabel}
      sidebarOpen={sidebarOpen}
      onToggleSidebar={toggleSidebar}
      defaultSettingsOpen={initialSettingsOpen}
      confirmQueue={presentation.confirmQueue}
      confirmFileMeta={CONFIRM_FILE_META}
      inlineQuotes={presentation.inlineQuotes}
      showWorkingBand={false}
      showFileEditsBand={false}
      settingsVariant={presentation.settingsVariant}
      orchestratorOverride={presentation.orchestratorOverride}
      className={className}
    />
  );
}
