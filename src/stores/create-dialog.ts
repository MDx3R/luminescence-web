import { create } from "zustand";

type CreateDialogState = {
  open: boolean;
  openCreate: () => void;
  closeCreate: () => void;
};

/** Окно «Новый пресет»: его открывают сайдбар пресетов и библиотека. */
export const useCreateDialogStore = create<CreateDialogState>()((set) => ({
  open: false,
  openCreate: () => set({ open: true }),
  closeCreate: () => set({ open: false }),
}));
