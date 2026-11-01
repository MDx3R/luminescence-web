"use client";

import { useQueryClient } from "@tanstack/react-query";

import type { ContextMenuEntry } from "@/components/ui/context-menu";
import { graphQueries, useRemoveGraph } from "@/features/graphs/api";
import { type GraphSummary, portableGraph } from "@/features/graphs/model";
import { defaultName, draftHref } from "@/features/library/create";
import { useRemoveWithUndo } from "@/features/workspace/use-remove-with-undo";
import { downloadJson } from "@/lib/download";
import { routes } from "@/lib/routes";
import { useToastStore } from "@/stores/toast";

/** Пункты меню агента в «Мои агенты». */
export function useGraphMenu(graph: GraphSummary): ContextMenuEntry[] {
  const queryClient = useQueryClient();
  const removeGraph = useRemoveGraph();
  const removeWithUndo = useRemoveWithUndo();
  const showToast = useToastStore((state) => state.showToast);
  const href = routes.graph(graph.id);

  return [
    { kind: "link", label: "Открыть в редакторе", href },
    {
      kind: "link",
      label: "Дублировать",
      // Копия открывается черновиком: в «Мои агенты» она попадёт после сохранения.
      href: draftHref({
        base: { source: "mine", id: graph.id },
        name: defaultName("graph", { name: graph.name, source: "mine" }),
        description: "",
      }),
    },
    {
      kind: "action",
      label: "Экспорт",
      hint: ".json",
      onSelect: () => {
        queryClient
          .fetchQuery(graphQueries.detail(graph.id))
          .then((detail) => {
            if (detail) downloadJson(graph.name, portableGraph(detail));
          })
          .catch(() => showToast("Не удалось скачать агента"));
      },
    },
    { kind: "separator", id: "danger" },
    {
      kind: "action",
      label: "Удалить агента",
      danger: true,
      onSelect: () =>
        removeWithUndo({
          remove: () => removeGraph(graph.id),
          message: `Агент «${graph.name}» удалён`,
          screens: [href],
        }),
    },
  ];
}
