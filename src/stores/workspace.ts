import type { Route } from "next";
import { create } from "zustand";

/** Разделы левого сайдбара. Библиотека — отдельный экран, а не раздел. */
export type SidebarSection =
  "folders" | "graphs" | "presets" | "sources" | "palette";

type WorkspaceState = {
  sidebarSection: SidebarSection;
  sidebarOpen: boolean;
  /** Последний экран вне библиотеки: туда возвращает выбор раздела. */
  lastWorkspacePath: Route;
  openSection: (section: SidebarSection) => void;
  toggleSidebar: () => void;
  rememberWorkspacePath: (path: Route) => void;
};

export const useWorkspaceStore = create<WorkspaceState>()((set) => ({
  sidebarSection: "palette",
  sidebarOpen: false,
  lastWorkspacePath: "/",
  openSection: (section) => set({ sidebarSection: section, sidebarOpen: true }),
  toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
  rememberWorkspacePath: (path) => set({ lastWorkspacePath: path }),
}));
