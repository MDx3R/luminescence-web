"use client";

import { ChevronLeft, Plus } from "lucide-react";
import { type ComponentType, Suspense } from "react";

import { IconButton } from "@/components/ui/icon-button";
import { FoldersPanel } from "@/features/folders/components/folders-panel";
import { PalettePanel } from "@/features/graph-editor/components/palette-panel";
import { GraphsPanel } from "@/features/graphs/components/graphs-panel";
import { PresetsPanel } from "@/features/presets/components/presets-panel";
import { SourcesPanel } from "@/features/sources/components/sources-panel";
import { type SidebarSection, useWorkspaceStore } from "@/stores/workspace";

type SectionConfig = {
  title: string;
  /** Кнопка «добавить» в шапке, если у раздела нет своего ряда действий. */
  addLabel?: string;
  Panel: ComponentType;
};

const SECTIONS: Record<SidebarSection, SectionConfig> = {
  folders: { title: "Папки и чаты", Panel: FoldersPanel },
  graphs: { title: "Мои агенты", Panel: GraphsPanel },
  presets: { title: "Пресеты ассистентов", Panel: PresetsPanel },
  sources: { title: "Источники", Panel: SourcesPanel },
  palette: {
    title: "Компоненты",
    addLabel: "Новый шаблон агента",
    Panel: PalettePanel,
  },
};

/** Левый сайдбар: список сущностей раздела рядом с открытым экраном. */
export function Sidebar({ section }: { section: SidebarSection }) {
  const toggleSidebar = useWorkspaceStore((state) => state.toggleSidebar);
  const { title, addLabel, Panel } = SECTIONS[section];

  return (
    <aside
      aria-label={title}
      className="flex h-full min-w-0 flex-col bg-background"
    >
      <header className="flex h-11 shrink-0 items-center gap-0.5 border-b border-border pr-2 pl-3.5">
        <h2 className="flex-1 truncate text-body font-semibold">{title}</h2>
        {addLabel && (
          <IconButton label={addLabel}>
            <Plus />
          </IconButton>
        )}
        <IconButton label="Скрыть панель" onClick={toggleSidebar}>
          <ChevronLeft />
        </IconButton>
      </header>
      <Suspense>
        <Panel />
      </Suspense>
    </aside>
  );
}
