"use client";

import { useQuery } from "@tanstack/react-query";
import { useSearchParams } from "next/navigation";

import { chatsListQueryOptions } from "@/entities/chat";
import { documentsListQueryOptions } from "@/entities/document";
import { useManageAgentsStore } from "@/features/manage-agents";
import { useIsMobile } from "@/shared/lib/use-is-mobile";
import { WorkspaceSidebar } from "@/widgets/sidebar";
import {
  useWorkspaceShellStore,
  useWorkspaceSidebarState,
} from "@/widgets/workspace-shell";

/** Извлекает id активной сущности из URL; для черновика `/chats/new` возвращает `undefined`. */
export function extractActiveItemId(pathname: string): string | undefined {
  const match = /^\/(?:chats|documents|sources)\/([^/]+)$/.exec(pathname);
  const id = match?.[1];
  if (!id || (pathname.startsWith("/chats/") && id === "new")) {
    return undefined;
  }
  return id;
}

/** Клиентская связка слота сайдбара с состоянием оболочки без cross-импорта между виджетами. */
export function WorkspaceSidebarSlot() {
  const searchParams = useSearchParams();
  const isMobile = useIsMobile();
  const { pathname, railSection, railSectionOverridden, defaultFolderZone } =
    useWorkspaceSidebarState();

  const storedFolderId = useWorkspaceShellStore(
    (state) => state.activeFolderId
  );
  const activeFolderOverridePath = useWorkspaceShellStore(
    (state) => state.activeFolderOverridePath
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
  const setSidebarOpen = useWorkspaceShellStore(
    (state) => state.setSidebarOpen
  );
  const selectedAgentId = useManageAgentsStore(
    (state) => state.selectedAgentId
  );

  const { data: chats = [] } = useQuery(chatsListQueryOptions());
  const { data: documents = [] } = useQuery(documentsListQueryOptions());

  // На `/sources/*` в десктопном режиме 3-зонную библиотеку рендерит сам SourceView,
  // а на мобилке единый ChatGPT-дровер рендерит WorkspaceSidebar.
  if (
    !isMobile &&
    pathname.startsWith("/sources/") &&
    railSection === "sources"
  ) {
    return null;
  }

  const routeItemId = extractActiveItemId(pathname);
  const isAgentsRoute =
    pathname === "/agents" || pathname.startsWith("/agents/");
  const queryFolderId = isAgentsRoute ? searchParams.get("folder") : null;
  const queryAgentId = isAgentsRoute ? searchParams.get("agent") : null;

  // На `/agents?folder=<id>` без ручного переключения рельсы показываем агентов этой папки.
  const effectiveSection =
    isAgentsRoute && queryFolderId && !railSectionOverridden
      ? "folders"
      : railSection;

  const effectiveDefaultFolderZone =
    isAgentsRoute && queryFolderId ? "agents" : defaultFolderZone;

  let routeFolderId: string | null | undefined;
  if (queryFolderId) {
    routeFolderId = queryFolderId;
  } else if (pathname.startsWith("/documents/") && routeItemId) {
    routeFolderId = documents.find((doc) => doc.id === routeItemId)?.folderId;
  } else if (pathname.startsWith("/chats/") && routeItemId) {
    const activeChat = chats.find((chat) => chat.id === routeItemId);
    if (activeChat) {
      routeFolderId = activeChat.folderId;
    }
  }

  const effectiveFolderId =
    activeFolderOverridePath === pathname
      ? storedFolderId
      : routeFolderId !== undefined
        ? routeFolderId
        : storedFolderId;

  const activeItemId = isAgentsRoute
    ? (queryAgentId ?? selectedAgentId ?? undefined)
    : routeItemId;

  return (
    <WorkspaceSidebar
      section={effectiveSection}
      activeFolderId={effectiveFolderId}
      activeItemId={activeItemId}
      defaultFolderZone={effectiveDefaultFolderZone}
      folderSettingsOpen={folderSettingsOpen}
      onSelectFolder={(folderId) => setActiveFolderId(folderId, pathname)}
      onFolderSettingsOpenChange={setFolderSettingsOpen}
      onCloseMobileDrawer={() => setSidebarOpen(false, pathname)}
    />
  );
}
