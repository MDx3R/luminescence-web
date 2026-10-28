import { create } from "zustand";

/** Кнопка в уведомлении: например, «Отменить» после удаления. */
export type ToastAction = { label: string; onSelect: () => void };

export type Toast = { id: number; text: string; action?: ToastAction };

type ToastState = {
  toast: Toast | null;
  showToast: (text: string, action?: ToastAction) => void;
  dismissToast: (id: number) => void;
};

let sequence = 0;

/** Уведомление о действии над экраном: «Пресет создан», «Чат удалён». */
export const useToastStore = create<ToastState>()((set) => ({
  toast: null,
  showToast: (text, action) => set({ toast: { id: ++sequence, text, action } }),
  dismissToast: (id) =>
    set((state) => (state.toast?.id === id ? { toast: null } : state)),
}));
