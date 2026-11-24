import { create } from "zustand";

type CreateTarget =
  | { scope: "mine" }
  | { scope: "folder"; folderId: string }
  | null;

type AgentUiState = {
  mineId: string;
  folderAgent: { folderId: string; agentId: string } | null;
  renamingId: string | null;
  create: CreateTarget;
  publishId: string | null;
  updateId: string | null;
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
  mineId: "supervisor",
  folderAgent: null,
  renamingId: null,
  create: null,
  publishId: null,
  updateId: null,
  selectMine: (mineId) => set({ mineId, folderAgent: null }),
  openFolderAgent: (folderId, agentId) =>
    set({ folderAgent: { folderId, agentId } }),
  closeFolderAgent: () => set({ folderAgent: null }),
  startRename: (renamingId) => set({ renamingId }),
  stopRename: () => set({ renamingId: null }),
  openCreate: (create) => set({ create }),
  closeCreate: () => set({ create: null }),
  openPublish: (publishId) => set({ publishId }),
  closePublish: () => set({ publishId: null }),
  openUpdate: (updateId) => set({ updateId }),
  closeUpdate: () => set({ updateId: null }),
}));
