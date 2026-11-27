"use client";

import { Icon } from "@/components/icon";
import { IconButton } from "@/components/ui/icon-button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useChatStore } from "@/features/chats/store/chat-store-context";
import { ChatStatusIcon } from "@/features/folders/components/chat-status-icon";
import type { ChatStatus } from "@/features/folders/model";
import { chatStatusLabel } from "@/features/folders/status";
import { SidebarToggle } from "@/features/workspace/components/sidebar-toggle";

/**
 * Шапка чата: папка или «Без папки», имя чата и настройки справа.
 * Состав тулбара слева не меняется — это общая кнопка сайдбара.
 */
export function ChatHeader({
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
  const togglePanel = useChatStore((state) => state.togglePanel);

  return (
    <ChatHeaderFrame
      title={title}
      folderName={folderName}
      status={status}
      statusReason={statusReason}
      panelOpen={panelOpen}
      onTogglePanel={togglePanel}
    />
  );
}

/**
 * Та же шапка без хранилища чата: пока лента грузится, панель ещё не открыть.
 * Классы совпадают с открытым чатом.
 */
export function ChatHeaderFrame({
  title,
  folderName,
  status,
  statusReason,
  panelOpen = false,
  onTogglePanel,
}: {
  title: string;
  folderName: string;
  status?: ChatStatus;
  statusReason?: string;
  panelOpen?: boolean;
  onTogglePanel?: () => void;
}) {
  return (
    <header className="flex h-12 shrink-0 items-center gap-1 border-b border-hover bg-bg px-2">
      <SidebarToggle />
      <div className="flex min-w-0 flex-1 items-center gap-2 pl-1 text-ui">
        {title ? (
          <>
            <span className="shrink-0 text-subtle">
              {folderName}
            </span>
            <span aria-hidden className="shrink-0 text-faint">
              /
            </span>
            <Icon name="chat" size="lg" className="text-muted" />
            <h1 className="min-w-0 truncate font-medium">{title}</h1>
            {status === "waiting" ? (
              <Tooltip>
                <TooltipTrigger
                  render={
                    <span
                      role="img"
                      className="inline-flex size-[var(--status)] shrink-0 items-center justify-center"
                    />
                  }
                  aria-label={statusReason ?? "Ждёт вас"}
                >
                  <span
                    aria-hidden
                    className="size-1.5 rounded-full bg-wait"
                  />
                </TooltipTrigger>
                <TooltipContent side="bottom">
                  {statusReason ?? "Ждёт вас"}
                </TooltipContent>
              </Tooltip>
            ) : (
              status && (
                <Tooltip>
                  <TooltipTrigger
                    render={<span role="img" className="inline-flex shrink-0" />}
                    aria-label={chatStatusLabel(status)}
                  >
                    <ChatStatusIcon status={status} />
                  </TooltipTrigger>
                  <TooltipContent side="bottom">
                    {statusReason ?? chatStatusLabel(status)}
                  </TooltipContent>
                </Tooltip>
              )
            )}
          </>
        ) : (
          <h1 className="sr-only">Загрузка чата</h1>
        )}
      </div>
      <IconButton
        label={panelOpen ? "Скрыть настройки чата" : "Настройки чата"}
        tooltipAlign="end"
        aria-pressed={panelOpen}
        onClick={onTogglePanel}
      >
        <Icon name="panel-right" size="md" />
      </IconButton>
    </header>
  );
}
