"use client";

import { Tabs as TabsPrimitive } from "@base-ui/react/tabs";
import { ChevronRight } from "lucide-react";
import { type ComponentType, type SVGProps, Suspense } from "react";

import {
  GraphChatsIcon,
  GraphIcon,
  NodePropertiesIcon,
} from "@/components/icons";
import { IconButton, iconButtonVariants } from "@/components/ui/icon-button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { NodeInspector } from "@/features/graph-editor/inspector/node-inspector";
import type { InspectorTab } from "@/features/graph-editor/store/editor-store";
import { useEditorStore } from "@/features/graph-editor/store/editor-store-context";

const TABS: {
  value: InspectorTab;
  label: string;
  icon: ComponentType<SVGProps<SVGSVGElement>>;
}[] = [
  { value: "node", label: "Свойства узла", icon: NodePropertiesIcon },
  { value: "graph", label: "Настройки графа", icon: GraphIcon },
  { value: "chats", label: "Чаты с этим графом", icon: GraphChatsIcon },
];

/** Правая панель редактора: настройки узла, графа и его чаты. */
export function InspectorPanel() {
  const tab = useEditorStore((state) => state.inspectorTab);
  const setTab = useEditorStore((state) => state.setInspectorTab);
  const toggleInspector = useEditorStore((state) => state.toggleInspector);
  const activeLabel = TABS.find((item) => item.value === tab)?.label;

  return (
    <TabsPrimitive.Root
      value={tab}
      onValueChange={(value: InspectorTab) => setTab(value)}
      className="flex h-full min-w-0 flex-col bg-surface"
      render={<aside aria-label="Настройки" />}
    >
      <div className="flex h-11 shrink-0 items-center gap-0.5 border-b border-border px-2">
        <TabsPrimitive.List
          aria-label="Панели настроек"
          className="flex gap-0.5"
        >
          {TABS.map(({ value, label, icon: Icon }) => (
            <Tooltip key={value}>
              <TooltipTrigger
                render={<TabsPrimitive.Tab value={value} />}
                aria-label={label}
                className={iconButtonVariants()}
              >
                <Icon />
              </TooltipTrigger>
              <TooltipContent>{label}</TooltipContent>
            </Tooltip>
          ))}
        </TabsPrimitive.List>
        <span aria-hidden className="mx-1 h-5 w-px bg-border-strong" />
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
        <TabsPrimitive.Panel value="node">
          <Suspense>
            <NodeInspector />
          </Suspense>
        </TabsPrimitive.Panel>
        <TabsPrimitive.Panel value="graph">
          <PendingSection title="Настройки графа" />
        </TabsPrimitive.Panel>
        <TabsPrimitive.Panel value="chats">
          <PendingSection title="Чаты с этим графом" />
        </TabsPrimitive.Panel>
      </div>
    </TabsPrimitive.Root>
  );
}

function PendingSection({ title }: { title: string }) {
  return (
    <p className="p-4 text-ui text-subtle-foreground">
      Раздел «{title}» появится в следующей итерации.
    </p>
  );
}
