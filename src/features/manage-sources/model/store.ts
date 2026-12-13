import { create } from "zustand";

import {
  filterSourcesByTag,
  sourcesInKnowledgeBase,
  type Source,
  type SourceKind,
} from "@/entities/source";

/** Активная зона 3-зонной библиотеки источников (без «Областей»). */
export type SourceZoneFilter =
  { kind: "all" } | { kind: "kb"; kbId: string } | { kind: "tag"; tag: string };

/** Активная вкладка-зона в левой панели источников (взаимоисключающие 3 зоны). */
export type SourcesSidebarZone = "bases" | "tags" | "src";

/** Сортировка списка источников. */
export type SourcesSortMode = "recent" | "name" | "err";

/** Сортировка списков баз знаний и тегов. */
export type SourcesGroupSortMode = "name" | "count";

/** Фильтр по состоянию источника. */
export interface SourcesStatusFilter {
  error: boolean;
  indexing: boolean;
  watch: boolean;
}

/** Локальный черновик редактирования метаданных и текста источника до `Ctrl + S`. */
export interface SourceDraft {
  name: string;
  previewText: string;
}

/** Проверяет, отслеживается ли ссылка автоматически. */
export function isWatchedLinkSource(source: Source): boolean {
  return (
    source.kind === "link" &&
    (source.watchFrequency ?? "manual") !== "manual" &&
    source.status !== "indexing" &&
    source.status !== "error"
  );
}

/** Фильтрует источники по активной зоне (База знаний / `#тег` / Все источники) и поисковому запросу. */
export function filterSourcesByZone(
  sources: readonly Source[],
  zone: SourceZoneFilter,
  query = ""
): Source[] {
  let scoped: Source[];
  if (zone.kind === "kb") {
    scoped = sourcesInKnowledgeBase(sources, zone.kbId);
  } else if (zone.kind === "tag") {
    scoped = filterSourcesByTag(sources, zone.tag);
  } else {
    scoped = [...sources];
  }

  const normalizedQuery = query.trim().toLowerCase();
  if (!normalizedQuery) {
    return scoped;
  }

  return scoped.filter((source) => {
    const haystack =
      `${source.name} ${source.previewText} ${source.tags.join(" ")}`.toLowerCase();
    return haystack.includes(normalizedQuery);
  });
}

/** Фильтрует и сортирует источники по зоне, типу, состоянию, поиску и сортировке. */
export function filterAndSortSources(
  sources: readonly Source[],
  options: {
    zone: SourceZoneFilter;
    kind?: SourceKind | "all";
    status?: Partial<SourcesStatusFilter>;
    sort?: SourcesSortMode;
    query?: string;
  }
): Source[] {
  const scoped = filterSourcesByZone(sources, options.zone, options.query);
  const kind = options.kind ?? "all";
  const status = options.status ?? {};
  const hasStatusFilter = Boolean(
    status.error || status.indexing || status.watch
  );

  const filtered = scoped.filter((source) => {
    if (kind !== "all" && source.kind !== kind) return false;
    if (!hasStatusFilter) return true;
    return Boolean(
      (status.error && source.status === "error") ||
      (status.indexing && source.status === "indexing") ||
      (status.watch && isWatchedLinkSource(source))
    );
  });

  if (options.sort === "name") {
    return [...filtered].sort((a, b) => a.name.localeCompare(b.name, "ru"));
  }
  if (options.sort === "err") {
    return [...filtered].sort((a, b) => {
      const errDiff =
        Number(b.status === "error") - Number(a.status === "error");
      if (errDiff !== 0) return errDiff;
      return Number(b.status === "indexing") - Number(a.status === "indexing");
    });
  }
  return filtered;
}

/** Проверяет, есть ли у источника несохранённые правки (черновик или флаг `unsaved`). */
export function isSourceDirty(
  source: Source,
  draft?: SourceDraft | null
): boolean {
  if (source.unsaved) {
    return true;
  }
  if (!draft) {
    return false;
  }
  return draft.name !== source.name || draft.previewText !== source.previewText;
}

export interface ManageSourcesStoreState {
  activeZone: SourceZoneFilter;
  sidebarZone: SourcesSidebarZone;
  sourceSort: SourcesSortMode;
  sourceKindFilter: SourceKind | "all";
  sourceStatusFilter: SourcesStatusFilter;
  kbSort: SourcesGroupSortMode;
  tagSort: SourcesGroupSortMode;
  selectedSourceId: string | null;
  searchQuery: string;
  uploadModalOpen: boolean;
  /** ID источника, для которого открыто окно настроек (`Настройки источника`). */
  settingsSourceId: string | null;
  /** ID базы знаний, для которой открыт выбор папки (`FolderPicker`). */
  attachFolderKbId: string | null;
  /** Несохранённые черновики редактируемых источников. */
  draftsBySourceId: Readonly<Record<string, SourceDraft>>;

  setActiveZone: (zone: SourceZoneFilter) => void;
  setSidebarZone: (zone: SourcesSidebarZone) => void;
  setSourceSort: (sort: SourcesSortMode) => void;
  setSourceKindFilter: (kind: SourceKind | "all") => void;
  toggleSourceStatusFilter: (key: keyof SourcesStatusFilter) => void;
  setKbSort: (sort: SourcesGroupSortMode) => void;
  setTagSort: (sort: SourcesGroupSortMode) => void;
  selectSource: (sourceId: string | null) => void;
  setSearchQuery: (query: string) => void;
  setUploadModalOpen: (open: boolean) => void;
  setSettingsSourceId: (sourceId: string | null) => void;
  setAttachFolderKbId: (kbId: string | null) => void;
  setSourceDraft: (sourceId: string, draft: SourceDraft) => void;
  clearSourceDraft: (sourceId: string) => void;
  reset: () => void;
}

const INITIAL_STATUS_FILTER: SourcesStatusFilter = {
  error: false,
  indexing: false,
  watch: false,
};

const INITIAL_STATE = {
  activeZone: { kind: "all" } as SourceZoneFilter,
  sidebarZone: "src" as SourcesSidebarZone,
  sourceSort: "recent" as SourcesSortMode,
  sourceKindFilter: "all" as SourceKind | "all",
  sourceStatusFilter: INITIAL_STATUS_FILTER,
  kbSort: "name" as SourcesGroupSortMode,
  tagSort: "name" as SourcesGroupSortMode,
  selectedSourceId: null,
  searchQuery: "",
  uploadModalOpen: false,
  settingsSourceId: null,
  attachFolderKbId: null,
  draftsBySourceId: {} as Readonly<Record<string, SourceDraft>>,
};

export const useManageSourcesStore = create<ManageSourcesStoreState>()(
  (set) => ({
    ...INITIAL_STATE,

    setActiveZone: (activeZone) => set({ activeZone }),
    setSidebarZone: (sidebarZone) => set({ sidebarZone }),
    setSourceSort: (sourceSort) => set({ sourceSort }),
    setSourceKindFilter: (sourceKindFilter) => set({ sourceKindFilter }),
    toggleSourceStatusFilter: (key) =>
      set((state) => ({
        sourceStatusFilter: {
          ...state.sourceStatusFilter,
          [key]: !state.sourceStatusFilter[key],
        },
      })),
    setKbSort: (kbSort) => set({ kbSort }),
    setTagSort: (tagSort) => set({ tagSort }),
    selectSource: (selectedSourceId) => set({ selectedSourceId }),
    setSearchQuery: (searchQuery) => set({ searchQuery }),
    setUploadModalOpen: (uploadModalOpen) => set({ uploadModalOpen }),
    setSettingsSourceId: (settingsSourceId) => set({ settingsSourceId }),
    setAttachFolderKbId: (attachFolderKbId) => set({ attachFolderKbId }),

    setSourceDraft: (sourceId, draft) =>
      set((state) => ({
        draftsBySourceId: {
          ...state.draftsBySourceId,
          [sourceId]: draft,
        },
      })),

    clearSourceDraft: (sourceId) =>
      set((state) => {
        if (!Object.hasOwn(state.draftsBySourceId, sourceId)) {
          return state;
        }
        const next = { ...state.draftsBySourceId };
        delete next[sourceId];
        return { draftsBySourceId: next };
      }),

    reset: () => set(INITIAL_STATE),
  })
);
