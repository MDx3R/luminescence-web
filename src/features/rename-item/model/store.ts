import { create } from "zustand";

export type RenameItemKind = "folder" | "chat" | "document" | "kb" | "tag";

export interface RenameTarget {
  kind: RenameItemKind;
  id: string;
  initialName: string;
}

interface RenameItemState {
  target: RenameTarget | null;
  draft: string;
  start: (target: RenameTarget) => void;
  setDraft: (draft: string) => void;
  cancel: () => void;
  commit: (
    onCommit: (target: RenameTarget, nextName: string) => void
  ) => boolean;
}

/** Состояние активного инлайн-переименования элемента в сайдбаре и шапке. */
export const useRenameItemStore = create<RenameItemState>()((set, get) => ({
  target: null,
  draft: "",
  start: (target) => set({ target, draft: target.initialName }),
  setDraft: (draft) => set({ draft }),
  cancel: () => set({ target: null, draft: "" }),
  commit: (onCommit) => {
    const { target, draft } = get();
    if (!target) return false;
    const trimmed = draft.trim();
    set({ target: null, draft: "" });
    if (!trimmed || trimmed === target.initialName) {
      return false;
    }
    onCommit(target, trimmed);
    return true;
  },
}));
