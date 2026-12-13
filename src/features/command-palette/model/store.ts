import { create } from "zustand";

export interface PaletteScopeFilter {
  folderId: string;
  label: string;
  badge?: string;
}

interface CommandPaletteState {
  open: boolean;
  query: string;
  scope: PaletteScopeFilter | null;
  activeIndex: number;
  openPalette: (scope?: PaletteScopeFilter | null) => void;
  closePalette: () => void;
  togglePalette: () => void;
  setQuery: (query: string) => void;
  setScope: (scope: PaletteScopeFilter | null) => void;
  clearScope: () => void;
  setActiveIndex: (index: number) => void;
}

/** Состояние глобальной командной палитры (Ctrl + K). */
export const useCommandPaletteStore = create<CommandPaletteState>()((set) => ({
  open: false,
  query: "",
  scope: null,
  activeIndex: 0,
  openPalette: (scope) =>
    set((state) => ({
      open: true,
      query: "",
      activeIndex: 0,
      scope: scope === undefined ? state.scope : scope,
    })),
  closePalette: () => set({ open: false, query: "", activeIndex: 0 }),
  togglePalette: () =>
    set((state) =>
      state.open
        ? { open: false, query: "", activeIndex: 0 }
        : { open: true, query: "", activeIndex: 0 }
    ),
  setQuery: (query) => set({ query, activeIndex: 0 }),
  setScope: (scope) => set({ scope, activeIndex: 0 }),
  clearScope: () => set({ scope: null, activeIndex: 0 }),
  setActiveIndex: (activeIndex) => set({ activeIndex }),
}));
