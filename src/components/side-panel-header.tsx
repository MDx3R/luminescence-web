"use client";

import { ChevronRight } from "lucide-react";
import type { ComponentType, ReactNode, SVGProps } from "react";

import { IconButton } from "@/components/ui/icon-button";
import { TabsIconTab, TabsList } from "@/components/ui/tabs";
import { ToolbarDivider } from "@/components/ui/toolbar-divider";

export type SidePanelTab<Value extends string> = {
  value: Value;
  label: string;
  icon: ComponentType<SVGProps<SVGSVGElement>>;
  /** Отметка поверх иконки, например точка «что-то ждёт». */
  badge?: ReactNode;
};

/**
 * Шапка правой панели: вкладки-иконки, название открытой вкладки и кнопка
 * «Скрыть». Ставится внутрь Tabs.
 */
export function SidePanelHeader<Value extends string>({
  label,
  tabs,
  activeTab,
  onClose,
}: {
  label: string;
  tabs: readonly SidePanelTab<Value>[];
  activeTab: Value;
  onClose: () => void;
}) {
  return (
    <div className="flex h-11 shrink-0 items-center gap-0.5 border-b border-border px-2">
      <TabsList variant="icons" aria-label={label}>
        {tabs.map(({ value, label: tabLabel, icon: Icon, badge }) => (
          <TabsIconTab key={value} value={value} label={tabLabel}>
            <Icon />
            {badge}
          </TabsIconTab>
        ))}
      </TabsList>
      <ToolbarDivider />
      <span className="flex-1 truncate pl-1 text-ui text-muted-foreground">
        {tabs.find((tab) => tab.value === activeTab)?.label}
      </span>
      <IconButton label="Скрыть панель" tooltipAlign="end" onClick={onClose}>
        <ChevronRight />
      </IconButton>
    </div>
  );
}
