import { create } from "zustand";

import {
  filterSourcesByTag,
  sourcesInKnowledgeBase,
  type Source,
} from "@/entities/source";

/** Активная зона 3-зонной библиотеки источников (без «Областей»). */
export type SourceZoneFilter =
  { kind: "all" } | { kind: "kb"; kbId: string } | { kind: "tag"; tag: string };

/** Локальный черновик редактирования метаданных и текста источника до `Ctrl + S`. */
export interface SourceDraft {
  name: string;
  previewText: string;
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
  selectedSourceId: string | null;
  searchQuery: string;
  uploadModalOpen: boolean;
  /** ID базы знаний, для которой открыт выбор папки (`FolderPicker`). */
  attachFolderKbId: string | null;
  /** Несохранённые черновики редактируемых источников. */
  draftsBySourceId: Readonly<Record<string, SourceDraft>>;

  setActiveZone: (zone: SourceZoneFilter) => void;
  selectSource: (sourceId: string | null) => void;
  setSearchQuery: (query: string) => void;
  setUploadModalOpen: (open: boolean) => void;
  setAttachFolderKbId: (kbId: string | null) => void;
  setSourceDraft: (sourceId: string, draft: SourceDraft) => void;
  clearSourceDraft: (sourceId: string) => void;
  reset: () => void;
}

const INITIAL_STATE = {
  activeZone: { kind: "all" } as SourceZoneFilter,
  selectedSourceId: null,
  searchQuery: "",
  uploadModalOpen: false,
  attachFolderKbId: null,
  draftsBySourceId: {} as Readonly<Record<string, SourceDraft>>,
};

export const useManageSourcesStore = create<ManageSourcesStoreState>()(
  (set) => ({
    ...INITIAL_STATE,

    setActiveZone: (activeZone) => set({ activeZone }),
    selectSource: (selectedSourceId) => set({ selectedSourceId }),
    setSearchQuery: (searchQuery) => set({ searchQuery }),
    setUploadModalOpen: (uploadModalOpen) => set({ uploadModalOpen }),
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
