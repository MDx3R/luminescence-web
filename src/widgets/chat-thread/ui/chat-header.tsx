"use client";

import type { ChatStatus } from "@/entities/chat";
import { Icon } from "@/shared/ui/icon";
import { IconButton } from "@/shared/ui/icon-button";
import { StatusIndicator } from "@/shared/ui/status-indicator";
import { WorkspaceHeader } from "@/shared/ui/workspace-header";

export interface ChatHeaderProps {
  title: string;
  scopeLabel?: string;
  status: ChatStatus;
  /** Текст подсказки/aria-label статуса ожидания (например, «Ждёт вашего разрешения»). */
  statusLabel?: string;
  sidebarOpen?: boolean;
  onToggleSidebar?: () => void;
  settingsOpen?: boolean;
  onToggleSettings?: () => void;
  showSettingsButton?: boolean;
  className?: string;
}

/** Шапка экрана чата (`MvpChat.dc.html`): путь, заголовок и индикатор статуса. */
export function ChatHeader({
  title,
  scopeLabel = "Без папки",
  status,
  statusLabel,
  sidebarOpen = true,
  onToggleSidebar,
  settingsOpen = false,
  onToggleSettings,
  showSettingsButton = false,
  className,
}: ChatHeaderProps) {
  const statusSlot =
    status === "waiting" ? (
      <StatusIndicator
        status="dot-wait"
        label={statusLabel ?? "Ждёт вашего ответа"}
      />
    ) : status === "working" ? (
      <StatusIndicator status="working" label="Агент работает" />
    ) : status === "error" ? (
      <StatusIndicator status="error" label="Ошибка генерации" />
    ) : undefined;

  return (
    <WorkspaceHeader
      ariaLabel="Шапка чата"
      sidebarOpen={sidebarOpen}
      onToggleSidebar={onToggleSidebar}
      breadcrumbs={[scopeLabel]}
      icon="chat"
      title={title}
      statusSlot={statusSlot}
      actions={
        showSettingsButton && onToggleSettings ? (
          <IconButton
            size="md"
            active={settingsOpen}
            aria-pressed={settingsOpen}
            label={settingsOpen ? "Скрыть настройки чата" : "Настройки чата"}
            tooltip={settingsOpen ? "Скрыть настройки чата" : "Настройки чата"}
            onClick={onToggleSettings}
          >
            <Icon name="sliders-horizontal" size="md" aria-hidden />
          </IconButton>
        ) : undefined
      }
      className={className}
    />
  );
}
