"use client";

import { usePathname, useSearchParams } from "next/navigation";

import {
  getRouteShellDefaults,
  resolveRailSection,
  resolveSidebarOpen,
  type RailSection,
  type RouteFolderZone,
  useWorkspaceShellStore,
} from "@/widgets/workspace-shell/model/store";

export interface WorkspaceSidebarState {
  pathname: string;
  sidebarOpen: boolean;
  railSection: RailSection;
  railSectionOverridden: boolean;
  defaultFolderZone: RouteFolderZone;
  toggleSidebar: () => void;
}

/** Вычисляет состояние сайдбара и рельсы для текущего маршрута с учётом ручных переключений. */
export function useWorkspaceSidebarState(): WorkspaceSidebarState {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const sidebarOpen = useWorkspaceShellStore((state) => state.sidebarOpen);
  const sidebarOverridePath = useWorkspaceShellStore(
    (state) => state.sidebarOverridePath
  );
  const activeRailSection = useWorkspaceShellStore(
    (state) => state.activeRailSection
  );
  const railSectionOverridePath = useWorkspaceShellStore(
    (state) => state.railSectionOverridePath
  );
  const toggleStoreSidebar = useWorkspaceShellStore(
    (state) => state.toggleSidebar
  );

  const isAgentsWithFolder =
    (pathname === "/agents" || pathname.startsWith("/agents/")) &&
    Boolean(searchParams.get("folder"));

  const effectiveSidebarOpen = resolveSidebarOpen(
    sidebarOpen,
    sidebarOverridePath,
    pathname
  );
  const railSectionOverridden = railSectionOverridePath === pathname;
  const effectiveRailSection =
    isAgentsWithFolder && !railSectionOverridden
      ? "folders"
      : resolveRailSection(
          activeRailSection,
          railSectionOverridePath,
          pathname
        );
  const { folderZone: defaultFolderZone } = getRouteShellDefaults(pathname);

  const toggleSidebar = () => {
    toggleStoreSidebar(pathname, effectiveSidebarOpen);
  };

  return {
    pathname,
    sidebarOpen: effectiveSidebarOpen,
    railSection: effectiveRailSection,
    railSectionOverridden,
    defaultFolderZone,
    toggleSidebar,
  };
}
