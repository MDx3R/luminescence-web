import { beforeEach, describe, expect, it, vi } from "vitest";

import { useToastStore } from "@/shared/model/toast";

import { executeRemoveWithUndo } from "./remove-with-undo";

describe("executeRemoveWithUndo", () => {
  beforeEach(() => {
    useToastStore.setState({ toast: null });
  });

  it("applies removal and shows toast with undo action", () => {
    const apply = vi.fn();
    const rollback = vi.fn();

    executeRemoveWithUndo({
      label: "Чат удалён",
      apply,
      rollback,
    });

    expect(apply).toHaveBeenCalledTimes(1);
    const toast = useToastStore.getState().toast;
    expect(toast).not.toBeNull();
    expect(toast?.text).toBe("Чат удалён");
    expect(toast?.placement).toBe("top");
    expect(toast?.action?.label).toBe("Отменить");
  });

  it("runs rollback at most once when undo action is triggered", () => {
    const rollback = vi.fn();

    executeRemoveWithUndo({
      label: "Папка удалена",
      apply: vi.fn(),
      rollback,
      placement: "bottom",
    });

    const toast = useToastStore.getState().toast;
    expect(toast?.placement).toBe("bottom");

    toast?.action?.onSelect();
    toast?.action?.onSelect();

    expect(rollback).toHaveBeenCalledTimes(1);
  });
});
