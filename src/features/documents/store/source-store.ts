import { createStore } from "zustand";

import type { ChatEditStatus } from "@/features/documents/editor/chat-edit";
import type { SourceVersion } from "@/features/documents/model";

export type SourceScreenState = {
  /** Последняя версия первой; растёт с каждым сохранением. */
  versions: SourceVersion[];
  /** Правки после последнего сохранения, кроме правки из чата. */
  editedSinceSave: boolean;
  /** Состояние правки из чата в редакторе; null — её нет в тексте. */
  chatEdit: ChatEditStatus | null;
  /** Версия, в которую вошла правка из чата. */
  chatEditSavedIn: number | null;

  markEdited: () => void;
  /** Сохраняет текст источника новой версией. */
  saveVersion: (savedAt: string) => void;
  /** Повторяет состояние правки из чата за редактором. */
  setChatEdit: (status: ChatEditStatus | null) => void;
};

export type SourceStore = ReturnType<typeof createSourceStore>;

export function createSourceStore(versions: SourceVersion[]) {
  return createStore<SourceScreenState>()((set) => ({
    versions,
    editedSinceSave: false,
    chatEdit: null,
    chatEditSavedIn: null,

    markEdited: () => set({ editedSinceSave: true }),
    saveVersion: (savedAt) =>
      set((state) => {
        const number = (state.versions[0]?.number ?? 0) + 1;
        return {
          versions: [
            { number, note: "Сохранено вручную", savedAt },
            ...state.versions,
          ],
          editedSinceSave: false,
          chatEditSavedIn:
            state.chatEdit === "pending" ? number : state.chatEditSavedIn,
        };
      }),
    setChatEdit: (status) =>
      set((state) =>
        state.chatEdit === status ? state : { chatEdit: status }
      ),
  }));
}

/** Есть что сохранить: свои правки или несохранённая правка из чата. */
export function selectDirty(state: SourceScreenState): boolean {
  return state.editedSinceSave || state.chatEdit === "pending";
}
