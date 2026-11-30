import type { Route } from "next";
import { create } from "zustand";

/** Разделы левого сайдбара. Библиотека — отдельный экран, а не раздел. */
export type SidebarSection = "folders" | "agents" | "sources";

type WorkspaceState = {
  sidebarSection: SidebarSection;
  sidebarOpen: boolean;
  commandPaletteOpen: boolean;
  /** Последний экран вне библиотеки: туда возвращает выбор раздела. */
  lastWorkspacePath: Route;
  openSection: (section: SidebarSection) => void;
  toggleSidebar: () => void;
  openCommandPalette: () => void;
  closeCommandPalette: () => void;
  toggleCommandPalette: () => void;
  rememberWorkspacePath: (path: Route) => void;
};

export const useWorkspaceStore = create<WorkspaceState>()((set) => ({
  sidebarSection: "folders",
  sidebarOpen: false,
  commandPaletteOpen: false,
  lastWorkspacePath: "/",
  openSection: (section) => set({ sidebarSection: section, sidebarOpen: true }),
  toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
  openCommandPalette: () => set({ commandPaletteOpen: true }),
  closeCommandPalette: () => set({ commandPaletteOpen: false }),
  toggleCommandPalette: () =>
    set((state) => ({ commandPaletteOpen: !state.commandPaletteOpen })),
  rememberWorkspacePath: (path) => set({ lastWorkspacePath: path }),
}));
