"use client";

import { ChevronRight } from "lucide-react";
import { type ComponentType, type SVGProps, Suspense } from "react";

import {
  GraphChatsIcon,
  GraphIcon,
  NodePropertiesIcon,
} from "@/components/icons";
import { PendingNote } from "@/components/pending-note";
import { IconButton } from "@/components/ui/icon-button";
import { IndicatorDot } from "@/components/ui/indicator-dot";
import { Tabs, TabsIconTab, TabsList, TabsPanel } from "@/components/ui/tabs";
import { ToolbarDivider } from "@/components/ui/toolbar-divider";
import { NodeInspector } from "@/features/graph-editor/inspector/node-inspector";
import type { InspectorTab } from "@/features/graph-editor/store/editor-store";
import { useEditorStore } from "@/features/graph-editor/store/editor-store-context";
import { useGraphSummary } from "@/features/graphs/hooks";

const TABS: {
  value: InspectorTab;
  label: string;
  icon: ComponentType<SVGProps<SVGSVGElement>>;
}[] = [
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
  const activeLabel = TABS.find((item) => item.value === tab)?.label;

  return (
    <Tabs
      value={tab}
      onValueChange={(value) => {
        if (isInspectorTab(value)) setTab(value);
      }}
      className="h-full min-w-0 bg-surface"
      render={<aside aria-label="Настройки" />}
    >
      <div className="flex h-11 shrink-0 items-center gap-0.5 border-b border-border px-2">
        <TabsList
          aria-label="Панели настроек"
          className="flex-nowrap gap-0.5 border-0 px-0"
        >
          {TABS.map(({ value, label, icon: Icon }) => (
            <TabsIconTab key={value} value={value} label={label}>
              <Icon />
              {value === "chats" && hasWaitingRuns && <IndicatorDot />}
            </TabsIconTab>
          ))}
        </TabsList>
        <ToolbarDivider />
        <span className="flex-1 truncate pl-1 text-ui text-muted-foreground">
          {activeLabel}
        </span>
        <IconButton
          label="Скрыть панель"
          tooltipAlign="end"
          onClick={toggleInspector}
        >
          <ChevronRight />
        </IconButton>
      </div>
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
