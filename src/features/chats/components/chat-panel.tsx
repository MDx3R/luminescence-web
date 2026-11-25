"use client";

import { X } from "lucide-react";

import { IconButton } from "@/components/ui/icon-button";
import { AssistantSettings } from "@/features/chats/components/assistant-settings";
import { useChatStore } from "@/features/chats/store/chat-store-context";

/**
 * Настройки чата. Ширины 340px в токенах нет, колонке не задана своя
 * ширина: её держит содержимое. Скрыта, пока её не откроют.
 */
export function ChatPanel() {
  const togglePanel = useChatStore((state) => state.togglePanel);

  return (
    <aside
      aria-label="Настройки чата"
      className="flex h-full shrink-0 flex-col border-l border-border bg-surface text-ink"
    >
      <div className="flex h-12 shrink-0 items-center gap-2 pr-2 pl-4">
        <span className="min-w-0 flex-1 truncate text-ui-title">
          Настройки чата
        </span>
        <IconButton
          label="Скрыть панель"
          tooltipAlign="end"
          onClick={togglePanel}
        >
          <X className="size-icon-md" />
        </IconButton>
      </div>
      <AssistantSettings />
    </aside>
  );
}
