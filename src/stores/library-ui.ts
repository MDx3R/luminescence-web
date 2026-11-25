import { create } from "zustand";

import {
  toggledCategory,
  type CatalogSection,
  type CatalogSort,
} from "@/features/library/agent-catalog";

type LibraryUiState = {
  section: CatalogSection;
  query: string;
  category: string | null;
  sort: CatalogSort;
  sortOpen: boolean;
  moreOpen: boolean;
  categoryQuery: string;
  setSection: (section: CatalogSection) => void;
  setQuery: (query: string) => void;
  clearQuery: () => void;
  toggleCategory: (category: string) => void;
  showAll: () => void;
  pickCategory: (category: string) => void;
  setSort: (sort: CatalogSort) => void;
  setSortOpen: (open: boolean) => void;
  setMoreOpen: (open: boolean) => void;
  setCategoryQuery: (query: string) => void;
  closeMenus: () => void;
  resetFilters: () => void;
};

/** Состояние каталога, которого на сервере нет: поиск, вкладка, меню. */
export const useLibraryUiStore = create<LibraryUiState>()((set) => ({
  section: "templates",
  query: "",
  category: null,
  sort: "popular",
  sortOpen: false,
  moreOpen: false,
  categoryQuery: "",
  setSection: (section) =>
    set({ section, category: null, moreOpen: false, categoryQuery: "" }),
  setQuery: (query) => set({ query }),
  clearQuery: () => set({ query: "" }),
  toggleCategory: (category) =>
    set((state) => ({ category: toggledCategory(state.category, category) })),
  showAll: () => set({ category: null }),
  pickCategory: (category) =>
    set({ category, moreOpen: false, categoryQuery: "" }),
  setSort: (sort) => set({ sort, sortOpen: false }),
  setSortOpen: (sortOpen) => set({ sortOpen }),
  setMoreOpen: (moreOpen) =>
    set(moreOpen ? { moreOpen, categoryQuery: "" } : { moreOpen }),
  setCategoryQuery: (categoryQuery) => set({ categoryQuery }),
  closeMenus: () => set({ sortOpen: false, moreOpen: false }),
  resetFilters: () => set({ query: "", category: null }),
}));
