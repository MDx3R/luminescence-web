"use client";

import { Icon } from "@/components/icon";
import { IconButton } from "@/components/ui/icon-button";
import { useWorkspaceStore } from "@/stores/workspace";

/** Кнопка в шапке экрана: показывает и скрывает левый сайдбар. */
export function SidebarToggle() {
  const sidebarOpen = useWorkspaceStore((state) => state.sidebarOpen);
  const toggleSidebar = useWorkspaceStore((state) => state.toggleSidebar);

  return (
    <IconButton
      label={sidebarOpen ? "Скрыть боковую панель" : "Показать боковую панель"}
      aria-pressed={sidebarOpen}
      onClick={toggleSidebar}
    >
      <Icon name="panel-left" size="md" />
    </IconButton>
  );
}
