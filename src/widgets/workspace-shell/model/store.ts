import { create } from "zustand";

export type RailSection = "folders" | "sources" | "agents";
export type RouteFolderZone = "agents" | "chats" | "documents";

export interface RouteShellDefaults {
  sidebarOpen: boolean;
  railSection: RailSection;
  folderZone: RouteFolderZone;
}

/** Значения сайдбара и рельсы по умолчанию для каждого маршрута артбордов. */
export function getRouteShellDefaults(pathname: string): RouteShellDefaults {
  if (pathname === "/" || pathname === "/library" || pathname === "/profile") {
    return {
      sidebarOpen: false,
      railSection: pathname === "/library" ? "agents" : "folders",
      folderZone: "chats",
    };
  }
  if (pathname.startsWith("/sources/")) {
    return {
      sidebarOpen: true,
      railSection: "sources",
      folderZone: "chats",
    };
  }
  if (pathname === "/agents" || pathname.startsWith("/agents/")) {
    return {
      sidebarOpen: true,
      railSection: "agents",
      folderZone: "agents",
    };
  }
  if (pathname.startsWith("/documents/")) {
    return {
      sidebarOpen: true,
      railSection: "folders",
      folderZone: "documents",
    };
  }
  return {
    sidebarOpen: true,
    railSection: "folders",
    folderZone: "chats",
  };
}

/** Итоговая видимость сайдбара: ручное переключение на текущем маршруте важнее дефолта. */
export function resolveSidebarOpen(
  sidebarOpen: boolean,
  sidebarOverridePath: string | null,
  pathname: string
): boolean {
  if (sidebarOverridePath === pathname) {
    return sidebarOpen;
  }
  return getRouteShellDefaults(pathname).sidebarOpen;
}

/** Итоговый раздел рельсы: ручной выбор на текущем маршруте важнее дефолта. */
export function resolveRailSection(
  activeRailSection: RailSection,
  railSectionOverridePath: string | null,
  pathname: string
): RailSection {
  if (railSectionOverridePath === pathname) {
    return activeRailSection;
  }
  return getRouteShellDefaults(pathname).railSection;
}

interface WorkspaceShellState {
  sidebarOpen: boolean;
  sidebarOverridePath: string | null;
  activeFolderId: string | null;
  activeFolderOverridePath: string | null;
  activeRailSection: RailSection;
  railSectionOverridePath: string | null;
  folderSettingsOpen: boolean;
  setSidebarOpen: (open: boolean, pathname?: string) => void;
  toggleSidebar: (pathname?: string, currentOpen?: boolean) => void;
  setActiveFolderId: (folderId: string | null, pathname?: string) => void;
  setActiveRailSection: (section: RailSection, pathname?: string) => void;
  openFolderSettings: () => void;
  closeFolderSettings: () => void;
  setFolderSettingsOpen: (open: boolean) => void;
}

/** UI-состояние оболочки рабочего пространства (сайдбар, активная папка, раздел рельсы). */
export const useWorkspaceShellStore = create<WorkspaceShellState>()((set) => ({
  sidebarOpen: true,
  sidebarOverridePath: null,
  activeFolderId: "ml-coursework",
  activeFolderOverridePath: null,
  activeRailSection: "folders",
  railSectionOverridePath: null,
  folderSettingsOpen: false,
  setSidebarOpen: (sidebarOpen, pathname) =>
    set({
      sidebarOpen,
      sidebarOverridePath: pathname ?? null,
    }),
  toggleSidebar: (pathname, currentOpen) =>
    set((state) => ({
      sidebarOpen:
        currentOpen !== undefined ? !currentOpen : !state.sidebarOpen,
      sidebarOverridePath: pathname ?? state.sidebarOverridePath,
    })),
  setActiveFolderId: (activeFolderId, pathname) =>
    set({
      activeFolderId,
      activeFolderOverridePath: pathname ?? null,
    }),
  setActiveRailSection: (activeRailSection, pathname) =>
    set({
      activeRailSection,
      sidebarOpen: true,
      railSectionOverridePath: pathname ?? null,
      sidebarOverridePath: pathname ?? null,
    }),
  openFolderSettings: () => set({ folderSettingsOpen: true }),
  closeFolderSettings: () => set({ folderSettingsOpen: false }),
  setFolderSettingsOpen: (folderSettingsOpen) => set({ folderSettingsOpen }),
}));
