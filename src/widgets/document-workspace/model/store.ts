import { create } from "zustand";

export type DocumentRightPanelTab = "chat" | "agents";

export interface DocumentWorkspaceState {
  rightPanelOpen: boolean;
  rightPanelTab: DocumentRightPanelTab;
  chatDraft: string;
  wholeLibraryChip: boolean;
  /** `null` означает наследование модели от агента/папки, строка — явное переопределение в чате. */
  selectedModelId: string | null;
  modelPickerOpen: boolean;
  selectedAgentId: string | null;
  memoryDraft: string;
  isSending: boolean;
  setRightPanelOpen: (open: boolean) => void;
  toggleRightPanel: () => void;
  setRightPanelTab: (tab: DocumentRightPanelTab) => void;
  openAgentsTab: () => void;
  setChatDraft: (draft: string) => void;
  setWholeLibraryChip: (enabled: boolean) => void;
  setSelectedModelId: (modelId: string | null) => void;
  setModelPickerOpen: (open: boolean) => void;
  setSelectedAgentId: (agentId: string | null) => void;
  setMemoryDraft: (draft: string) => void;
  setIsSending: (sending: boolean) => void;
  resetWorkspaceUi: () => void;
}

const INITIAL_STATE = {
  rightPanelOpen: true,
  rightPanelTab: "chat" as DocumentRightPanelTab,
  chatDraft: "",
  wholeLibraryChip: false,
  selectedModelId: null,
  modelPickerOpen: false,
  selectedAgentId: null,
  memoryDraft: "",
  isSending: false,
};

/** UI-состояние рабочей области документа: правая панель (Чат / Агенты папки), ввод и модель. */
export const useDocumentWorkspaceStore = create<DocumentWorkspaceState>()(
  (set) => ({
    ...INITIAL_STATE,
    setRightPanelOpen: (open) => set({ rightPanelOpen: open }),
    toggleRightPanel: () =>
      set((state) => ({ rightPanelOpen: !state.rightPanelOpen })),
    setRightPanelTab: (tab) =>
      set({ rightPanelTab: tab, rightPanelOpen: true }),
    openAgentsTab: () =>
      set((state) =>
        state.rightPanelOpen && state.rightPanelTab === "agents"
          ? { rightPanelTab: "chat" }
          : { rightPanelOpen: true, rightPanelTab: "agents" }
      ),
    setChatDraft: (draft) => set({ chatDraft: draft }),
    setWholeLibraryChip: (enabled) => set({ wholeLibraryChip: enabled }),
    setSelectedModelId: (modelId) =>
      set({ selectedModelId: modelId, modelPickerOpen: false }),
    setModelPickerOpen: (open) => set({ modelPickerOpen: open }),
    setSelectedAgentId: (agentId) =>
      set({ selectedAgentId: agentId, memoryDraft: "" }),
    setMemoryDraft: (draft) => set({ memoryDraft: draft }),
    setIsSending: (sending) => set({ isSending: sending }),
    resetWorkspaceUi: () => set({ ...INITIAL_STATE }),
  })
);
