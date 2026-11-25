"use client";

import { Icon } from "@/components/icon";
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
      <div className="border-border flex h-12 shrink-0 items-center gap-1 border-b px-3">
        <span className="text-body min-w-0 flex-1 truncate font-medium">
          Настройки чата
        </span>
        <IconButton
          label="Скрыть панель"
          tooltipAlign="end"
          onClick={togglePanel}
        >
          <Icon name="close" size="md" />
        </IconButton>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto">
        <AssistantSettings />
      </div>
    </aside>
  );
}
