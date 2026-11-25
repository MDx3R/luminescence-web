import { create } from "zustand";

type CreateTarget =
  { scope: "mine" } | { scope: "folder"; folderId: string } | null;

export type AgentsPlace = "mine" | "folder";

type AgentUiState = {
  /** Какой из кадров /agents открыт: коллекция или агент папки. */
  place: AgentsPlace;
  mineId: string;
  folderAgent: { folderId: string; agentId: string } | null;
  renamingId: string | null;
  create: CreateTarget;
  publishId: string | null;
  updateId: string | null;
  showMine: () => void;
  showFolder: (folderId: string, agentId: string) => void;
  selectMine: (id: string) => void;
  openFolderAgent: (folderId: string, agentId: string) => void;
  closeFolderAgent: () => void;
  startRename: (id: string) => void;
  stopRename: () => void;
  openCreate: (target: Exclude<CreateTarget, null>) => void;
  closeCreate: () => void;
  openPublish: (id: string) => void;
  closePublish: () => void;
  openUpdate: (id: string) => void;
  closeUpdate: () => void;
};

export const useAgentUiStore = create<AgentUiState>()((set) => ({
  place: "mine",
  mineId: "supervisor",
  folderAgent: null,
  renamingId: null,
  create: null,
  publishId: null,
  updateId: null,
  showMine: () => set({ place: "mine" }),
  showFolder: (folderId, agentId) =>
    set({
      place: "folder",
      folderAgent: { folderId, agentId },
      publishId: null,
    }),
  selectMine: (mineId) => set({ mineId, folderAgent: null, place: "mine" }),
  openFolderAgent: (folderId, agentId) =>
    set({ folderAgent: { folderId, agentId } }),
  closeFolderAgent: () => set({ folderAgent: null, place: "mine" }),
  startRename: (renamingId) => set({ renamingId }),
  stopRename: () => set({ renamingId: null }),
  openCreate: (create) => set({ create }),
  closeCreate: () => set({ create: null }),
  openPublish: (publishId) => set({ publishId }),
  closePublish: () => set({ publishId: null }),
  openUpdate: (updateId) => set({ updateId }),
  closeUpdate: () => set({ updateId: null }),
}));
