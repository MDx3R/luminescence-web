import { create } from "zustand";

/** Кнопка в уведомлении: например, «Отменить» после удаления. */
export type ToastAction = { label: string; onSelect: () => void };

/** Сверху — обычные действия. Снизу — тосты профиля из макета. */
export type ToastPlacement = "top" | "bottom";

export type Toast = {
  id: number;
  text: string;
  action?: ToastAction;
  placement: ToastPlacement;
  /** Класс одного уведомления. Остальные экраны его не задают. */
  className?: string;
};

const TOP_TOAST_MS = 2800;

/** Профиль держит тост 2,6 с, а с «Отменить» — 6 с. Остальные остаются сверху на 2,8 с. */
export function toastDuration(
  placement: ToastPlacement,
  undo: boolean
): number {
  if (placement === "bottom") return undo ? 6000 : 2600;
  return TOP_TOAST_MS;
}

type ToastState = {
  toast: Toast | null;
  showToast: (
    text: string,
    action?: ToastAction,
    placement?: ToastPlacement,
    className?: string
  ) => void;
  dismissToast: (id: number) => void;
};

let sequence = 0;

/** Уведомление о действии над экраном: «Пресет создан», «Чат удалён». */
export const useToastStore = create<ToastState>()((set) => ({
  toast: null,
  showToast: (text, action, placement = "top", className) =>
    set({ toast: { id: ++sequence, text, action, placement, className } }),
  dismissToast: (id) =>
    set((state) => (state.toast?.id === id ? { toast: null } : state)),
}));
