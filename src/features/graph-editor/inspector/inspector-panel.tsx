"use client";

import { Suspense } from "react";

import {
  GraphChatsIcon,
  GraphIcon,
  NodePropertiesIcon,
} from "@/components/icons";
import { PendingNote } from "@/components/pending-note";
import {
  SidePanelHeader,
  type SidePanelTab,
} from "@/components/side-panel-header";
import { IndicatorDot } from "@/components/ui/indicator-dot";
import { Tabs, TabsPanel } from "@/components/ui/tabs";
import { NodeInspector } from "@/features/graph-editor/inspector/node-inspector";
import type { InspectorTab } from "@/features/graph-editor/store/editor-store";
import { useEditorStore } from "@/features/graph-editor/store/editor-store-context";
import { useGraphSummary } from "@/features/graphs/hooks";

const TABS: SidePanelTab<InspectorTab>[] = [
  { value: "node", label: "Свойства узла", icon: NodePropertiesIcon },
  { value: "graph", label: "Настройки графа", icon: GraphIcon },
  { value: "chats", label: "Чаты с этим графом", icon: GraphChatsIcon },
];

function isInspectorTab(value: unknown): value is InspectorTab {
  return TABS.some((tab) => tab.value === value);
}

/** Правая панель редактора: настройки узла, графа и его чаты. */
export function InspectorPanel() {
  const tab = useEditorStore((state) => state.inspectorTab);
  const setTab = useEditorStore((state) => state.setInspectorTab);
  const toggleInspector = useEditorStore((state) => state.toggleInspector);
  const graphId = useEditorStore((state) => state.graphId);
  const hasWaitingRuns = (useGraphSummary(graphId)?.runs.waiting ?? 0) > 0;
  const tabs = TABS.map((item) =>
    item.value === "chats" && hasWaitingRuns
      ? { ...item, badge: <IndicatorDot /> }
      : item
  );

  return (
    <Tabs
      value={tab}
      onValueChange={(value) => {
        if (isInspectorTab(value)) setTab(value);
      }}
      className="h-full min-w-0 bg-surface"
      render={<aside aria-label="Настройки" />}
    >
      <SidePanelHeader
        label="Панели настроек"
        tabs={tabs}
        activeTab={tab}
        onClose={toggleInspector}
      />
      <div className="min-h-0 flex-1 overflow-y-auto">
        <TabsPanel value="node">
          <Suspense>
            <NodeInspector />
          </Suspense>
        </TabsPanel>
        <TabsPanel value="graph">
          <PendingNote />
        </TabsPanel>
        <TabsPanel value="chats">
          <PendingNote />
        </TabsPanel>
      </div>
    </Tabs>
  );
}
