"use client";

import { usePathname } from "next/navigation";

import { isGraphEditorPath, isLibraryPath } from "@/lib/routes";
import { type SidebarSection, useWorkspaceStore } from "@/stores/workspace";

/**
 * Раздел, который сейчас показывает сайдбар, или null, если сайдбар скрыт.
 * В библиотеке сайдбара нет; «Компоненты графа» есть только в редакторе,
 * вне его вместо них открываются папки.
 */
export function useActiveSidebarSection(): SidebarSection | null {
  const pathname = usePathname();
  const section = useWorkspaceStore((state) => state.sidebarSection);
  const open = useWorkspaceStore((state) => state.sidebarOpen);

  if (!open || isLibraryPath(pathname)) return null;
  if (section === "palette" && !isGraphEditorPath(pathname)) return "folders";
  return section;
}
