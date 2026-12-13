import { create } from "zustand";

export type DocumentViewMode = "visual" | "source";

export interface DocumentWorkspaceState {
  rightPanelOpen: boolean;
  /** Расширенная ширина правой чат-панели (520px вместо базовых 380px). */
  panelWide: boolean;
  viewMode: DocumentViewMode;
  chatDraft: string;
  wholeLibraryChip: boolean;
  /** `null` означает оркестратора папки по умолчанию. */
  selectedOrchestratorId: string | null;
  isSending: boolean;
  setRightPanelOpen: (open: boolean) => void;
  toggleRightPanel: () => void;
  togglePanelWide: () => void;
  setViewMode: (mode: DocumentViewMode) => void;
  setChatDraft: (draft: string) => void;
  setWholeLibraryChip: (enabled: boolean) => void;
  setSelectedOrchestratorId: (agentId: string | null) => void;
  setIsSending: (sending: boolean) => void;
  resetWorkspaceUi: () => void;
}

type DocumentWorkspaceInitialState = Pick<
  DocumentWorkspaceState,
  | "rightPanelOpen"
  | "panelWide"
  | "viewMode"
  | "chatDraft"
  | "wholeLibraryChip"
  | "selectedOrchestratorId"
  | "isSending"
>;

const INITIAL_STATE: DocumentWorkspaceInitialState = {
  rightPanelOpen: true,
  panelWide: false,
  viewMode: "visual",
  chatDraft: "",
  wholeLibraryChip: false,
  selectedOrchestratorId: null,
  isSending: false,
};

/** UI-состояние рабочей области документа: правая чат-панель, режим просмотра и ввод. */
export const useDocumentWorkspaceStore = create<DocumentWorkspaceState>()(
  (set) => ({
    ...INITIAL_STATE,
    setRightPanelOpen: (open) => set({ rightPanelOpen: open }),
    toggleRightPanel: () =>
      set((state) => ({ rightPanelOpen: !state.rightPanelOpen })),
    togglePanelWide: () => set((state) => ({ panelWide: !state.panelWide })),
    setViewMode: (mode) => set({ viewMode: mode }),
    setChatDraft: (draft) => set({ chatDraft: draft }),
    setWholeLibraryChip: (enabled) => set({ wholeLibraryChip: enabled }),
    setSelectedOrchestratorId: (agentId) =>
      set({ selectedOrchestratorId: agentId }),
    setIsSending: (sending) => set({ isSending: sending }),
    resetWorkspaceUi: () => set({ ...INITIAL_STATE }),
  })
);
