"use client";

import { useMemo } from "react";

import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { createStageResolver } from "@/features/graph-editor/model/flow";
import { useEditorStore } from "@/features/graph-editor/store/editor-store-context";

const stageButtonClassName =
  "inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-md px-[9px] py-[5px] text-ui whitespace-nowrap text-foreground hover:bg-hover aria-disabled:cursor-default aria-disabled:text-subtle-foreground aria-disabled:hover:bg-transparent aria-pressed:bg-hover";

/** Полоса этапов над холстом: клик выделяет узлы этапа. */
export function StageStrip() {
  const stages = useEditorStore((state) => state.stages);
  const nodes = useEditorStore((state) => state.nodes);
  const focusedStageId = useEditorStore((state) => state.focusedStageId);
  const toggleStageFocus = useEditorStore((state) => state.toggleStageFocus);
  const clearStageFocus = useEditorStore((state) => state.clearStageFocus);

  // В счётчике этапа — агенты и точки HILT, инструменты не считаются.
  const nodeCounts = useMemo(() => {
    const counts = new Map<number, number>();
    const stageOf = createStageResolver(nodes);
    for (const node of nodes) {
      const stageId = stageOf(node);
      if (stageId === null || node.type === "tool") continue;
      counts.set(stageId, (counts.get(stageId) ?? 0) + 1);
    }
    return counts;
  }, [nodes]);

  if (stages.length === 0) return null;

  return (
    <div className="flex items-center gap-0.5 overflow-x-auto border-b border-border px-3 py-1.5">
      <button
        type="button"
        aria-pressed={focusedStageId === null}
        onClick={clearStageFocus}
        className={stageButtonClassName}
      >
        Все этапы
      </button>
      {stages.map((stage) => (
        <Tooltip key={stage.id}>
          <TooltipTrigger
            // aria-disabled вместо disabled: у отключённой кнопки не видна подсказка.
            aria-pressed={focusedStageId === stage.id}
            aria-disabled={stage.inFolderChat}
            onClick={() => {
              if (!stage.inFolderChat) toggleStageFocus(stage.id);
            }}
            className={stageButtonClassName}
          >
            <span
              className="font-mono text-meta"
              style={{ color: stage.textColor }}
            >
              {stage.id}
            </span>
            <span>{stage.name}</span>
            <span className="text-meta text-subtle-foreground">
              {stage.inFolderChat
                ? "в чате папки"
                : (nodeCounts.get(stage.id) ?? 0)}
            </span>
          </TooltipTrigger>
          <TooltipContent>
            {stage.inFolderChat
              ? "Подготовка идёт в обычном чате папки до запуска графа"
              : "Показать узлы этапа"}
          </TooltipContent>
        </Tooltip>
      ))}
    </div>
  );
}
