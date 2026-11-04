"use client";

import type { ContextMenuEntry } from "@/components/ui/context-menu";
import { useRemoveSource } from "@/features/sources/api";
import type { Source } from "@/features/sources/model";
import { useRemoveWithUndo } from "@/features/workspace/use-remove-with-undo";
import { routes } from "@/lib/routes";
import { renameTarget, useRenameStore } from "@/stores/rename";

/** Пункты меню источника в сайдбаре. */
export function useSourceMenu(source: Source): ContextMenuEntry[] {
  const removeSource = useRemoveSource();
  const removeWithUndo = useRemoveWithUndo();
  const startRename = useRenameStore((state) => state.startRename);
  const href = routes.source(source.id);

  return [
    { kind: "link", label: "Открыть", href },
    {
      kind: "action",
      label: "Переименовать",
      onSelect: () => startRename(renameTarget("source", source.id)),
    },
    { kind: "separator", id: "danger" },
    {
      kind: "action",
      label: "Удалить источник",
      danger: true,
      onSelect: () =>
        removeWithUndo({
          remove: () => removeSource(source.id),
          message: `Источник «${source.name}» удалён`,
          screens: [href],
        }),
    },
  ];
}
