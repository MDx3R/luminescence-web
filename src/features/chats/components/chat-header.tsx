"use client";

import { PanelRight } from "lucide-react";

import { IconButton } from "@/components/ui/icon-button";
import { ToolbarDivider } from "@/components/ui/toolbar-divider";
import { useChatStore } from "@/features/chats/store/chat-store-context";
import { SidebarToggle } from "@/features/workspace/components/sidebar-toggle";

export function ChatHeader({ title }: { title: string }) {
  const panelOpen = useChatStore((state) => state.panelOpen);
  const togglePanel = useChatStore((state) => state.togglePanel);

  return (
    <header className="flex h-11 shrink-0 items-center gap-1 border-b border-border px-2">
      <SidebarToggle />
      <ToolbarDivider />
      <h1 className="flex-1 truncate text-title font-semibold">{title}</h1>
      <IconButton
        label={panelOpen ? "Скрыть карту запроса" : "Показать карту запроса"}
        tooltipAlign="end"
        aria-pressed={panelOpen}
        onClick={togglePanel}
      >
        <PanelRight />
      </IconButton>
    </header>
  );
}
