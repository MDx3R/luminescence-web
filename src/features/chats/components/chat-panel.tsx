"use client";

import { NodePropertiesIcon, RequestMapIcon } from "@/components/icons";
import {
  SidePanelHeader,
  type SidePanelTab,
} from "@/components/side-panel-header";
import { Tabs, TabsPanel } from "@/components/ui/tabs";
import { AssistantSettings } from "@/features/chats/components/assistant-settings";
import { RequestMap } from "@/features/chats/components/request-map";
import type { ChatPanelTab } from "@/features/chats/store/chat-store";
import { useChatStore } from "@/features/chats/store/chat-store-context";

const TABS: SidePanelTab<ChatPanelTab>[] = [
  { value: "map", label: "Карта запроса", icon: RequestMapIcon },
  { value: "assistant", label: "Ассистент чата", icon: NodePropertiesIcon },
];

function isChatPanelTab(value: unknown): value is ChatPanelTab {
  return TABS.some((tab) => tab.value === value);
}

/** Правая панель чата: карта запроса и настройки ассистента. */
export function ChatPanel() {
  const tab = useChatStore((state) => state.panelTab);
  const setTab = useChatStore((state) => state.setPanelTab);
  const togglePanel = useChatStore((state) => state.togglePanel);

  return (
    <Tabs
      value={tab}
      onValueChange={(value) => {
        if (isChatPanelTab(value)) setTab(value);
      }}
      className="h-full min-w-0 bg-surface"
      render={<aside aria-label="Панель чата" />}
    >
      <SidePanelHeader
        label="Панели чата"
        tabs={TABS}
        activeTab={tab}
        onClose={togglePanel}
      />
      <div className="min-h-0 flex-1 overflow-y-auto">
        <TabsPanel value="map">
          <RequestMap />
        </TabsPanel>
        <TabsPanel value="assistant">
          <AssistantSettings />
        </TabsPanel>
      </div>
    </Tabs>
  );
}
