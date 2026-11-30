"use client";

import { PanelShell } from "@/components/ui/panel";
import { AssistantSettings } from "@/features/chats/components/assistant-settings";
import { useChatStore } from "@/features/chats/store/chat-store-context";

/**
 * Настройки чата. Использует общую рамку PanelShell; скрыта, пока не откроют.
 */
export function ChatPanel() {
  const togglePanel = useChatStore((state) => state.togglePanel);

  return (
    <PanelShell
      onClose={togglePanel}
      className="min-h-0 shrink-0 text-ink"
    >
      <AssistantSettings />
    </PanelShell>
  );
}
