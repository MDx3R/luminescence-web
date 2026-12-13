"use client";

import { usePathname } from "next/navigation";

import { WorkspaceSidebar } from "@/widgets/sidebar";
import { useWorkspaceShellStore } from "@/widgets/workspace-shell";

function extractActiveItemId(pathname: string): string | null {
  const match = /^\/(?:chats|documents|sources)\/([^/]+)$/.exec(pathname);
  return match?.[1] ?? null;
}

/** Клиентская связка слота сайдбара с состоянием оболочки без cross-импорта между виджетами. */
export function WorkspaceSidebarSlot() {
  const pathname = usePathname();
  const activeRailSection = useWorkspaceShellStore(
    (state) => state.activeRailSection
  );
  const activeFolderId = useWorkspaceShellStore(
    (state) => state.activeFolderId
  );
  const folderSettingsOpen = useWorkspaceShellStore(
    (state) => state.folderSettingsOpen
  );
  const setActiveFolderId = useWorkspaceShellStore(
    (state) => state.setActiveFolderId
  );
  const setFolderSettingsOpen = useWorkspaceShellStore(
    (state) => state.setFolderSettingsOpen
  );

  return (
    <WorkspaceSidebar
      section={activeRailSection}
      activeFolderId={activeFolderId}
      activeItemId={extractActiveItemId(pathname)}
      folderSettingsOpen={folderSettingsOpen}
      onSelectFolder={setActiveFolderId}
      onFolderSettingsOpenChange={setFolderSettingsOpen}
    />
  );
}
