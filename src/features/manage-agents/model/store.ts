import { create } from "zustand";

import type {
  AgentRecord,
  AgentSourceUpdateDiff,
  AgentUpdateSelection,
  LibraryAgentItem,
} from "@/entities/agent";

export type AgentEditorTab = "instr" | "know" | "mem" | "perm" | "folders";

export type AgentPublishVisibility = "link" | "all";

export type LibrarySortOption = "pop" | "new" | "name";

export interface AgentPublishDialogState {
  open: boolean;
  agentId: string | null;
  visibility: AgentPublishVisibility;
  attachKnowledgeBases: boolean;
  selectedKbIds: readonly string[];
  changelog: string;
}

export interface AgentUpdateDialogState {
  open: boolean;
  agentId: string | null;
  selection: AgentUpdateSelection;
}

export interface AgentCreateDialogState {
  open: boolean;
  folderId: string | null;
}

export const INITIAL_PUBLISH_DIALOG: AgentPublishDialogState = {
  open: false,
  agentId: null,
  visibility: "all",
  attachKnowledgeBases: false,
  selectedKbIds: [],
  changelog: "",
};

export const INITIAL_UPDATE_SELECTION: AgentUpdateSelection = {
  instruction: true,
  permissions: true,
  model: true,
  kbIds: true,
  description: true,
};

export const INITIAL_UPDATE_DIALOG: AgentUpdateDialogState = {
  open: false,
  agentId: null,
  selection: { ...INITIAL_UPDATE_SELECTION },
};

export const INITIAL_CREATE_DIALOG: AgentCreateDialogState = {
  open: false,
  folderId: null,
};

/** Формирует начальный набор чекбоксов по фактическому диффу обновления. */
export function createUpdateSelectionFromDiff(
  diff?: AgentSourceUpdateDiff
): AgentUpdateSelection {
  if (!diff) {
    return {
      instruction: false,
      permissions: false,
      model: false,
      kbIds: false,
      description: false,
    };
  }
  return {
    instruction: Boolean(diff.instruction),
    permissions: Boolean(diff.permissions),
    model: Boolean(diff.model),
    kbIds: Boolean(
      diff.kbIds &&
      (diff.kbIds.added.length > 0 || diff.kbIds.removed.length > 0)
    ),
    description: Boolean(diff.description),
  };
}

/** Проверяет, выбрано ли хотя бы одно поле для выборочного обновления. */
export function hasAnyUpdateSelected(selection: AgentUpdateSelection): boolean {
  return (
    selection.instruction ||
    selection.permissions ||
    selection.model ||
    selection.kbIds ||
    selection.description
  );
}

/** Фильтрует и сортирует каталог библиотеки агентов по поиску, категории и плоскому тегу. */
export function filterLibraryAgents(
  items: readonly LibraryAgentItem[],
  options: {
    query?: string;
    category?: string;
    tag?: string | null;
    sort?: LibrarySortOption;
  }
): LibraryAgentItem[] {
  const normalizedQuery = (options.query ?? "").trim().toLowerCase();
  const category = options.category ?? "Все";
  const tag = options.tag ?? null;
  const sort = options.sort ?? "pop";

  const filtered = items.filter((item) => {
    if (category !== "Все" && item.category !== category) {
      return false;
    }
    if (tag && !item.tags.includes(tag)) {
      return false;
    }
    if (normalizedQuery) {
      const haystack =
        `${item.name} ${item.description} ${item.author} ${item.tags.join(" ")}`.toLowerCase();
      if (!haystack.includes(normalizedQuery)) {
        return false;
      }
    }
    return true;
  });

  return [...filtered].sort((left, right) => {
    if (sort === "pop") {
      return right.copiesCount - left.copiesCount;
    }
    if (sort === "new") {
      return right.publishedAt.localeCompare(left.publishedAt);
    }
    return left.name.localeCompare(right.name, "ru");
  });
}

/** Собирает уникальные категории из каталога библиотеки с количеством агентов. */
export function collectLibraryCategories(
  items: readonly LibraryAgentItem[]
): { name: string; count: number }[] {
  const counts = new Map<string, number>();
  for (const item of items) {
    counts.set(item.category, (counts.get(item.category) ?? 0) + 1);
  }
  return [
    { name: "Все", count: items.length },
    ...Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .map(([name, count]) => ({ name, count })),
  ];
}

/** Собирает уникальные плоские теги из каталога библиотеки. */
export function collectLibraryTags(
  items: readonly LibraryAgentItem[]
): string[] {
  const set = new Set<string>();
  for (const item of items) {
    for (const tag of item.tags) {
      set.add(tag);
    }
  }
  return Array.from(set).sort((a, b) => a.localeCompare(b, "ru"));
}

/** Возвращает список привязанных папок и число записей памяти агента в каждой из них. */
export function getLinkedFoldersSummary(
  agent: AgentRecord,
  foldersById: Readonly<Record<string, { id: string; name: string }>>
): { folderId: string; folderName: string; memoryCount: number }[] {
  if (agent.scope.kind === "local") {
    const folder = foldersById[agent.scope.folderId];
    return [
      {
        folderId: agent.scope.folderId,
        folderName: folder?.name ?? agent.scope.folderId,
        memoryCount: agent.memory.length,
      },
    ];
  }

  return agent.scope.linkedFolderIds.map((folderId) => ({
    folderId,
    folderName: foldersById[folderId]?.name ?? folderId,
    memoryCount: agent.folderMemory[folderId]?.length ?? 0,
  }));
}

export interface ManageAgentsStoreState {
  selectedAgentId: string | null;
  activeEditorTab: AgentEditorTab;
  publishDialog: AgentPublishDialogState;
  updateDialog: AgentUpdateDialogState;
  createDialog: AgentCreateDialogState;
  libraryQuery: string;
  libraryCategory: string;
  libraryTag: string | null;
  librarySort: LibrarySortOption;
  libraryPreviewAgentId: string | null;

  selectAgent: (agentId: string | null) => void;
  setActiveEditorTab: (tab: AgentEditorTab) => void;

  openPublishDialog: (agent: AgentRecord) => void;
  closePublishDialog: () => void;
  setPublishVisibility: (visibility: AgentPublishVisibility) => void;
  setPublishAttachKnowledgeBases: (attach: boolean) => void;
  togglePublishKbId: (kbId: string) => void;
  setPublishChangelog: (changelog: string) => void;

  openUpdateDialog: (agent: AgentRecord) => void;
  closeUpdateDialog: () => void;
  toggleUpdateField: (field: keyof AgentUpdateSelection) => void;

  openCreateDialog: (folderId?: string | null) => void;
  closeCreateDialog: () => void;

  setLibraryQuery: (query: string) => void;
  setLibraryCategory: (category: string) => void;
  setLibraryTag: (tag: string | null) => void;
  setLibrarySort: (sort: LibrarySortOption) => void;
  openLibraryPreview: (agentId: string | null) => void;
  reset: () => void;
}

const INITIAL_STATE = {
  selectedAgentId: null,
  activeEditorTab: "instr" as AgentEditorTab,
  publishDialog: INITIAL_PUBLISH_DIALOG,
  updateDialog: INITIAL_UPDATE_DIALOG,
  createDialog: INITIAL_CREATE_DIALOG,
  libraryQuery: "",
  libraryCategory: "Все",
  libraryTag: null,
  librarySort: "pop" as LibrarySortOption,
  libraryPreviewAgentId: null,
};

export const useManageAgentsStore = create<ManageAgentsStoreState>()((set) => ({
  ...INITIAL_STATE,

  selectAgent: (selectedAgentId) => set({ selectedAgentId }),
  setActiveEditorTab: (activeEditorTab) => set({ activeEditorTab }),

  openPublishDialog: (agent) =>
    set({
      publishDialog: {
        open: true,
        agentId: agent.id,
        visibility: "all",
        attachKnowledgeBases: agent.kbIds.length > 0,
        selectedKbIds: [...agent.kbIds],
        changelog: agent.publication?.changelog ?? "",
      },
    }),

  closePublishDialog: () => set({ publishDialog: INITIAL_PUBLISH_DIALOG }),

  setPublishVisibility: (visibility) =>
    set((state) => ({
      publishDialog: { ...state.publishDialog, visibility },
    })),

  setPublishAttachKnowledgeBases: (attachKnowledgeBases) =>
    set((state) => ({
      publishDialog: { ...state.publishDialog, attachKnowledgeBases },
    })),

  togglePublishKbId: (kbId) =>
    set((state) => {
      const exists = state.publishDialog.selectedKbIds.includes(kbId);
      const selectedKbIds = exists
        ? state.publishDialog.selectedKbIds.filter((id) => id !== kbId)
        : [...state.publishDialog.selectedKbIds, kbId];
      return {
        publishDialog: { ...state.publishDialog, selectedKbIds },
      };
    }),

  setPublishChangelog: (changelog) =>
    set((state) => ({
      publishDialog: { ...state.publishDialog, changelog },
    })),

  openUpdateDialog: (agent) =>
    set({
      updateDialog: {
        open: true,
        agentId: agent.id,
        selection: createUpdateSelectionFromDiff(agent.pendingUpdate),
      },
    }),

  closeUpdateDialog: () => set({ updateDialog: INITIAL_UPDATE_DIALOG }),

  toggleUpdateField: (field) =>
    set((state) => ({
      updateDialog: {
        ...state.updateDialog,
        selection: {
          ...state.updateDialog.selection,
          [field]: !state.updateDialog.selection[field],
        },
      },
    })),

  openCreateDialog: (folderId = null) =>
    set({
      createDialog: { open: true, folderId },
    }),

  closeCreateDialog: () => set({ createDialog: INITIAL_CREATE_DIALOG }),

  setLibraryQuery: (libraryQuery) => set({ libraryQuery }),
  setLibraryCategory: (libraryCategory) => set({ libraryCategory }),
  setLibraryTag: (libraryTag) => set({ libraryTag }),
  setLibrarySort: (librarySort) => set({ librarySort }),
  openLibraryPreview: (libraryPreviewAgentId) => set({ libraryPreviewAgentId }),

  reset: () => set(INITIAL_STATE),
}));
