"use client";

import { type ComponentType, Suspense } from "react";

import { Icon } from "@/components/icon";
import { IconButton } from "@/components/ui/icon-button";
import { SidebarFrame } from "@/components/ui/sidebar-frame";
import { AgentsSidebar } from "@/features/agents/components/agents-sidebar";
import { FoldersPanel } from "@/features/folders/components/folders-panel";
import { SourcesPanel } from "@/features/sources/components/sources-panel";
import { type SidebarSection, useWorkspaceStore } from "@/stores/workspace";

type SectionConfig = {
  title: string;
  Panel: ComponentType;
};

const SECTIONS: Record<Exclude<SidebarSection, "agents">, SectionConfig> = {
  folders: { title: "Папки и чаты", Panel: FoldersPanel },
  sources: { title: "Источники", Panel: SourcesPanel },
};

/** Левый сайдбар: список сущностей раздела рядом с открытым экраном. */
export function Sidebar({ section }: { section: SidebarSection }) {
  if (section === "agents") {
    return (
      <Suspense>
        <AgentsSidebar />
      </Suspense>
    );
  }
  return <SectionSidebar section={section} />;
}

function SectionSidebar({
  section,
}: {
  section: Exclude<SidebarSection, "agents">;
}) {
  const toggleSidebar = useWorkspaceStore((state) => state.toggleSidebar);
  const { title, Panel } = SECTIONS[section];

  const titled = section !== "folders" && section !== "sources";

  return (
    <SidebarFrame title={title}>
      {titled && (
        <header className="border-line flex h-11 shrink-0 items-center gap-0.5 border-b pr-2 pl-3.5">
          <h2 className="text-ui flex-1 truncate font-semibold">{title}</h2>
          <IconButton label="Скрыть панель" onClick={toggleSidebar}>
            <Icon name="chevron-left" size="md" />
          </IconButton>
        </header>
      )}
      <Suspense>
        <Panel />
      </Suspense>
    </SidebarFrame>
  );
}
