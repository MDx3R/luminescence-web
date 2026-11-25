"use client";

import type { ReactNode } from "react";

import { Icon, type IconName } from "@/components/icon";
import { IconButton } from "@/components/ui/icon-button";
import { TabsIconTab, TabsList } from "@/components/ui/tabs";
import { ToolbarDivider } from "@/components/ui/toolbar-divider";

export type SidePanelTab<Value extends string> = {
  value: Value;
  label: string;
  icon: IconName;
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
    <div className="border-border flex h-11 shrink-0 items-center gap-0.5 border-b px-2">
      <TabsList variant="icons" aria-label={label}>
        {tabs.map(({ value, label: tabLabel, icon, badge }) => (
          <TabsIconTab key={value} value={value} label={tabLabel}>
            <Icon name={icon} size="md" />
            {badge}
          </TabsIconTab>
        ))}
      </TabsList>
      <ToolbarDivider />
      <span className="text-muted-foreground flex-1 truncate pl-1 text-ui">
        {tabs.find((tab) => tab.value === activeTab)?.label}
      </span>
      <IconButton label="Скрыть панель" tooltipAlign="end" onClick={onClose}>
        <Icon name="chevron-right" size="md" />
      </IconButton>
    </div>
  );
}
