import { create } from "zustand";

export type Toast = { id: number; text: string };

type ToastState = {
  toast: Toast | null;
  showToast: (text: string) => void;
  dismissToast: (id: number) => void;
};

let sequence = 0;

/** Уведомление о действии над экраном: «Пресет создан», «Опубликован». */
export const useToastStore = create<ToastState>()((set) => ({
  toast: null,
  showToast: (text) => set({ toast: { id: ++sequence, text } }),
  dismissToast: (id) =>
    set((state) => (state.toast?.id === id ? { toast: null } : state)),
}));
