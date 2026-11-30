"use client";

import { Icon } from "@/components/icon";
import { IconButton } from "@/components/ui/icon-button";
import { Participants } from "@/components/ui/participants";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { WorkspaceHeader } from "@/components/ui/workspace-header";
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
  const statusNode =
    status === "waiting" ? (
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
          <span aria-hidden className="size-1.5 rounded-full bg-wait" />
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
    );

  return (
    <WorkspaceHeader
      ariaLabel={title || "Загрузка чата"}
      sidebarToggle={<SidebarToggle />}
      breadcrumbs={title ? [folderName] : []}
      icon={title ? "chat" : undefined}
      title={title}
      statusSlot={
        title ? (
          statusNode
        ) : (
          <h1 className="sr-only">Загрузка чата</h1>
        )
      }
      actions={
        <div className="flex items-center gap-1">
          <Popover>
            <IconButton
              render={<PopoverTrigger />}
              label="Участники чата"
              tooltipAlign="end"
            >
              <Icon name="agents" size="lg" />
            </IconButton>
            <PopoverContent
              side="bottom"
              align="end"
              className="border-0 bg-transparent p-0 shadow-none"
            >
              <Participants
                orchestrator={{
                  id: "orchestrator",
                  letter: "У",
                  name: "Универсальный",
                  subtitle: "Оркестратор чата",
                  color: "var(--accent-ink)",
                  tint: "var(--accent-tint)",
                }}
              />
            </PopoverContent>
          </Popover>
          <IconButton
            label={panelOpen ? "Скрыть настройки чата" : "Настройки чата"}
            tooltipAlign="end"
            aria-pressed={panelOpen}
            onClick={onTogglePanel}
          >
            <Icon name="panel-right" size="lg" />
          </IconButton>
        </div>
      }
    />
  );
}
