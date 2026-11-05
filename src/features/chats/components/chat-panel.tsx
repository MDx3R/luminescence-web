"use client";

import { X } from "lucide-react";

import { IconButton } from "@/components/ui/icon-button";
import { AssistantSettings } from "@/features/chats/components/assistant-settings";
import { useChatStore } from "@/features/chats/store/chat-store-context";

/** Настройки этого чата. Скрыты, пока их не откроют из шапки. */
export function ChatPanel() {
  const togglePanel = useChatStore((state) => state.togglePanel);

  return (
    <aside
      aria-label="Настройки чата"
      className="flex h-full min-w-0 flex-col bg-surface"
    >
      <div className="flex h-12 shrink-0 items-center gap-1 border-b border-border px-3">
        <span className="min-w-0 flex-1 truncate text-body font-medium">
          Настройки чата
        </span>
        <IconButton
          label="Скрыть панель"
          tooltipAlign="end"
          onClick={togglePanel}
        >
          <X />
        </IconButton>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto">
        <AssistantSettings />
      </div>
    </aside>
  );
}
