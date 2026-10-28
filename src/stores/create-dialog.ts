import { create } from "zustand";

import type { CreateKind } from "@/features/library/model";

type CreateDialogState = {
  /** Что создаём; null — окно закрыто. */
  kind: CreateKind | null;
  /** Из «Все» библиотеки: агент или пресет выбирается в самом окне. */
  chooseKind: boolean;
  openCreate: (kind: CreateKind, chooseKind?: boolean) => void;
  closeCreate: () => void;
};

/** Окно «Новый агент» и «Новый пресет»: его открывают сайдбары и библиотека. */
export const useCreateDialogStore = create<CreateDialogState>()((set) => ({
  kind: null,
  chooseKind: false,
  openCreate: (kind, chooseKind = false) => set({ kind, chooseKind }),
  closeCreate: () => set({ kind: null }),
}));
