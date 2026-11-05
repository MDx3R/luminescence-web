import { create } from "zustand";

/** Что переименовывают в сайдбаре: строка дерева папок или источник. */
type RenameKind = "folder" | "chat" | "document" | "source";

/** Ключ строки: тип сущности и её id, «chat:abc». */
export type RenameTarget = `${RenameKind}:${string}`;

type RenameState = {
  /** Строка сайдбара, которая сейчас переименовывается. */
  target: RenameTarget | null;
  startRename: (target: RenameTarget) => void;
  stopRename: () => void;
  /** Записать черновик. Клик по подложке меню вызывает это, пока поле открыто. */
  commit: () => void;
  setCommit: (commit: () => void) => void;
};

/** Переименование прямо в строке сайдбара: его начинает пункт меню. */
export const useRenameStore = create<RenameState>()((set) => ({
  target: null,
  startRename: (target) => set({ target }),
  stopRename: () => set({ target: null }),
  commit: () => {},
  setCommit: (commit) => set({ commit }),
}));

export function renameTarget(kind: RenameKind, id: string): RenameTarget {
  return `${kind}:${id}`;
}
