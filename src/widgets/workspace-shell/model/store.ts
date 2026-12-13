import { create } from "zustand";

export type RailSection = "folders" | "sources" | "agents";

interface WorkspaceShellState {
  sidebarOpen: boolean;
  activeFolderId: string | null;
  activeRailSection: RailSection;
  folderSettingsOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
  toggleSidebar: () => void;
  setActiveFolderId: (folderId: string | null) => void;
  setActiveRailSection: (section: RailSection) => void;
  openFolderSettings: () => void;
  closeFolderSettings: () => void;
  setFolderSettingsOpen: (open: boolean) => void;
}

/** UI-состояние оболочки рабочего пространства (сайдбар, активная папка, раздел рельсы). */
export const useWorkspaceShellStore = create<WorkspaceShellState>()((set) => ({
  sidebarOpen: true,
  activeFolderId: "folder-ml",
  activeRailSection: "folders",
  folderSettingsOpen: false,
  setSidebarOpen: (sidebarOpen) => set({ sidebarOpen }),
  toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
  setActiveFolderId: (activeFolderId) => set({ activeFolderId }),
  setActiveRailSection: (activeRailSection) =>
    set({ activeRailSection, sidebarOpen: true }),
  openFolderSettings: () => set({ folderSettingsOpen: true }),
  closeFolderSettings: () => set({ folderSettingsOpen: false }),
  setFolderSettingsOpen: (folderSettingsOpen) => set({ folderSettingsOpen }),
}));
