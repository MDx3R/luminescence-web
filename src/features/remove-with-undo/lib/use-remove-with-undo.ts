"use client";

import { useCallback } from "react";

import {
  executeRemoveWithUndo,
  type RemoveWithUndoOptions,
} from "./remove-with-undo";

/** Хук обратимого удаления: применяет мутацию и показывает тост с «Отменить». */
export function useRemoveWithUndo(): (options: RemoveWithUndoOptions) => void {
  return useCallback((options: RemoveWithUndoOptions) => {
    executeRemoveWithUndo(options);
  }, []);
}
