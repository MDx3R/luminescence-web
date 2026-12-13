import { type ToastPlacement, useToastStore } from "@/shared/model/toast";

export interface RemoveWithUndoOptions {
  /** Текст уведомления после удаления (например, «Чат удалён»). */
  label: string;
  /** Применяет удаление к кэшу или состоянию. */
  apply: () => void;
  /** Откатывает удаление при нажатии «Отменить». */
  rollback: () => void;
  /** Положение тоста (по умолчанию `"top"`). */
  placement?: ToastPlacement;
}

/** Выполняет удаление и показывает тост с одноразовой кнопкой «Отменить». */
export function executeRemoveWithUndo({
  label,
  apply,
  rollback,
  placement = "top",
}: RemoveWithUndoOptions): void {
  apply();
  let undone = false;
  useToastStore.getState().showToast(
    label,
    {
      label: "Отменить",
      onSelect: () => {
        if (undone) return;
        undone = true;
        rollback();
      },
    },
    placement
  );
}
