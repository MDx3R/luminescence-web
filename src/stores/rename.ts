import { create } from "zustand";

type RenameState = {
  /** Строка сайдбара, которая сейчас переименовывается: «chat:abc». */
  target: string | null;
  startRename: (target: string) => void;
  stopRename: () => void;
};

/** Переименование прямо в строке сайдбара: его начинает пункт меню. */
export const useRenameStore = create<RenameState>()((set) => ({
  target: null,
  startRename: (target) => set({ target }),
  stopRename: () => set({ target: null }),
}));

/** Ключ строки: тип сущности и её id. */
export function renameTarget(kind: string, id: string): string {
  return `${kind}:${id}`;
}
