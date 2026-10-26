"use client";

import { useQuery } from "@tanstack/react-query";
import {
  Folder,
  PanelLeft,
  PanelRight,
  Play,
  Redo2,
  Save,
  Undo2,
} from "lucide-react";
import { useEffect } from "react";

import { IconButton } from "@/components/ui/icon-button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { hasIssue } from "@/features/graph-editor/model/flow";
import { useEditorStore } from "@/features/graph-editor/store/editor-store-context";
import { graphQueries } from "@/features/graphs/api";
import { describeGraph } from "@/features/graphs/summary";
import { cn } from "@/lib/utils";
import { useWorkspaceStore } from "@/stores/workspace";

/** Шапка редактора: название, сохранение версии, папка и запуск. */
export function EditorHeader() {
  const graphId = useEditorStore((state) => state.graphId);
  const graphName = useEditorStore((state) => state.graphName);
  const runFolder = useEditorStore((state) => state.runFolder);
  const dirty = useEditorStore((state) => state.dirty);
  const save = useEditorStore((state) => state.save);
  const inspectorOpen = useEditorStore((state) => state.inspectorOpen);
  const toggleInspector = useEditorStore((state) => state.toggleInspector);
  const hasIssues = useEditorStore((state) => state.nodes.some(hasIssue));
  useSaveShortcut(save);
  const sidebarOpen = useWorkspaceStore((state) => state.sidebarOpen);
  const toggleSidebar = useWorkspaceStore((state) => state.toggleSidebar);

  const { data: summaries } = useQuery(graphQueries.list());
  const summary = summaries?.find((graph) => graph.id === graphId);

  const runLabel = hasIssues
    ? "Запуск заблокирован: исправьте ошибки графа"
    : `Запустить в папке «${runFolder.name}»`;

  return (
    <header className="flex h-11 shrink-0 items-center gap-1 border-b border-border px-2">
      <IconButton
        label={
          sidebarOpen ? "Скрыть боковую панель" : "Показать боковую панель"
        }
        aria-pressed={sidebarOpen}
        onClick={toggleSidebar}
      >
        <PanelLeft />
      </IconButton>
      <Divider />
      <Tooltip>
        <TooltipTrigger
          render={<h1 />}
          className="mr-2 cursor-default truncate text-title font-semibold"
        >
          {graphName}
        </TooltipTrigger>
        {summary && (
          <TooltipContent>граф · {describeGraph(summary)}</TooltipContent>
        )}
      </Tooltip>
      <IconButton
        label={
          dirty
            ? "Есть несохранённые изменения · Ctrl+S"
            : "Все изменения сохранены"
        }
        onClick={save}
        className={cn(!dirty && "text-subtle-foreground")}
      >
        <Save />
        {dirty && (
          <span
            aria-hidden
            className="absolute top-1 right-1 size-[7px] rounded-full border-[1.5px] border-background bg-warning"
          />
        )}
      </IconButton>
      <IconButton label="Отменить · Ctrl+Z" disabled>
        <Undo2 />
      </IconButton>
      <IconButton label="Повторить · Ctrl+Y" disabled>
        <Redo2 />
      </IconButton>
      <div className="flex-1" />
      <Tooltip>
        <TooltipTrigger
          aria-label={`Папка запуска ${runFolder.name}, сменить`}
          className="inline-flex h-[30px] cursor-pointer items-center gap-1.5 rounded-md border border-border-strong bg-surface px-2 text-ui text-foreground hover:bg-hover"
        >
          <Folder aria-hidden className="size-3.5 text-muted-foreground" />
          {runFolder.name}
          <span aria-hidden className="text-micro text-subtle-foreground">
            ▾
          </span>
        </TooltipTrigger>
        <TooltipContent align="end">
          Папка запуска: итог сохранится в неё
        </TooltipContent>
      </Tooltip>
      <IconButton
        label={runLabel}
        tooltipAlign="end"
        aria-disabled={hasIssues}
        className={cn(
          "w-8 bg-foreground text-background hover:bg-foreground/85 hover:text-background",
          hasIssues &&
            "bg-active text-subtle-foreground hover:bg-active hover:text-subtle-foreground"
        )}
      >
        <Play className="size-3 fill-current" />
      </IconButton>
      <Divider />
      <IconButton
        label={
          inspectorOpen ? "Скрыть панель настроек" : "Показать панель настроек"
        }
        tooltipAlign="end"
        aria-pressed={inspectorOpen}
        onClick={toggleInspector}
      >
        <PanelRight />
      </IconButton>
    </header>
  );
}

/** Ctrl+S (⌘S) сохраняет версию графа вместо сохранения страницы. */
function useSaveShortcut(save: () => void) {
  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if ((event.ctrlKey || event.metaKey) && event.code === "KeyS") {
        event.preventDefault();
        save();
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [save]);
}

function Divider() {
  return <span aria-hidden className="mx-1 h-5 w-px bg-border-strong" />;
}
