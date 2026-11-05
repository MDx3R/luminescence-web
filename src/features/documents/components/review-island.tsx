"use client";

import type { Editor } from "@tiptap/core";
import { useEditorState } from "@tiptap/react";
import {
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
} from "lucide-react";

import { FoldedDocumentIcon, QuickActionsIcon } from "@/components/icons";
import { IconButton } from "@/components/ui/icon-button";
import { Menu, MenuContent, MenuItem, MenuTrigger } from "@/components/ui/menu";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Island } from "@/features/documents/components/island";
import {
  agentChangeIds,
  agentReviewKey,
  reviewFileMeta,
} from "@/features/documents/editor/agent-review";
import { useAgentReviewActions } from "@/features/documents/editor/use-agent-review";
import type { OtherReviewFile } from "@/features/documents/model";
import { useDocumentStore } from "@/features/documents/store/document-store-context";
import { formatCount } from "@/lib/plural";
import { EDIT_FORMS } from "@/lib/word-forms";

/**
 * Островок на время правок: файл, стрелки по правкам, «без пометок»
 * и решение по всему файлу. Когда файл проверен, предлагает следующий.
 */
export function ReviewIsland({
  editor,
  fileName,
  otherFiles,
}: {
  editor: Editor;
  fileName: string;
  otherFiles: OtherReviewFile[];
}) {
  const showToast = useDocumentStore((state) => state.showToast);
  const { acceptAll, rejectAll } = useAgentReviewActions(editor);
  const review = useEditorState({
    editor,
    selector: ({ editor: current }) => {
      const state = agentReviewKey.getState(current.state);
      return {
        ids: agentChangeIds(current.state.doc),
        currentId: state?.currentId ?? null,
        clean: state?.clean ?? false,
        // Пока правки ещё не вставлены в документ, «Файл проверен» не показываем.
        decided: Object.keys(state?.decisions ?? {}).length,
      };
    },
  });
  const fileCount = 1 + otherFiles.length;
  const index = Math.max(
    0,
    review.ids.indexOf(review.currentId ?? review.ids[0] ?? "")
  );

  function step(delta: number) {
    const { ids, currentId } = review;
    if (!ids.length) return;
    const at = Math.max(0, ids.indexOf(currentId ?? ids[0] ?? ""));
    const next = ids[(at + delta + ids.length) % ids.length];
    if (next) editor.commands.focusAgentChange(next);
  }

  function openOther(file: OtherReviewFile) {
    showToast(
      `Откроются «${file.name}»: ${formatCount(file.pending, EDIT_FORMS)}, тот же островок`
    );
  }

  return (
    <Island>
      <Menu>
        <Tooltip>
          <TooltipTrigger
            render={<MenuTrigger />}
            aria-label="Файлы с правками"
            className="inline-flex h-[30px] cursor-pointer items-center gap-1.5 rounded-full pr-2 pl-1.5 text-ui font-medium text-foreground hover:bg-hover"
          >
            <QuickActionsIcon className="size-4" />
            <span className="max-w-[170px] truncate">{fileName}</span>
            <span className="font-normal text-subtle-foreground tabular-nums">
              1 из {fileCount}
            </span>
            <ChevronDown className="size-3 stroke-[2.6] text-subtle-foreground" />
          </TooltipTrigger>
          <TooltipContent side="top">Файлы с правками</TooltipContent>
        </Tooltip>
        <MenuContent
          side="top"
          align="start"
          sideOffset={10}
          aria-label="Файлы с правками"
          className="w-[320px]"
        >
          <div className="px-2 pt-1.5 pb-1 text-meta text-subtle-foreground">
            Файлы с правками
          </div>
          <MenuItem
            className="bg-separator data-highlighted:bg-separator"
            onClick={() => {
              const id = review.currentId ?? review.ids[0];
              if (id) editor.commands.focusAgentChange(id);
            }}
          >
            <FoldedDocumentIcon className="size-4 text-muted-foreground" />
            <span className="min-w-0 flex-1 truncate">{fileName}</span>
            {review.ids.length > 0 && (
              <span aria-hidden className="size-1.5 rounded-full bg-warning" />
            )}
            <span className="text-label text-subtle-foreground">
              {reviewFileMeta(review.ids.length)}
            </span>
          </MenuItem>
          {otherFiles.map((file) => (
            <MenuItem key={file.name} onClick={() => openOther(file)}>
              <FoldedDocumentIcon className="size-4 text-muted-foreground" />
              <span className="min-w-0 flex-1 truncate">{file.name}</span>
              {file.pending > 0 && (
                <span
                  aria-hidden
                  className="size-1.5 rounded-full bg-warning"
                />
              )}
              <span className="text-label text-subtle-foreground">
                {reviewFileMeta(file.pending)}
              </span>
            </MenuItem>
          ))}
        </MenuContent>
      </Menu>
      {(review.ids.length > 0 || review.decided > 0) && (
        <span aria-hidden className="mx-0.5 h-[18px] w-px bg-hover" />
      )}
      {review.ids.length > 0 ? (
        <>
          <IconButton
            label="Предыдущая правка"
            tooltipSide="top"
            size="md"
            className="rounded-full"
            onClick={() => step(-1)}
          >
            <ChevronLeft className="stroke-[1.95]" />
          </IconButton>
          <span className="min-w-11 text-center text-ui text-body-foreground tabular-nums">
            {index + 1} из {review.ids.length}
          </span>
          <IconButton
            label="Следующая правка"
            tooltipSide="top"
            size="md"
            className="rounded-full"
            onClick={() => step(1)}
          >
            <ChevronRight className="stroke-[1.95]" />
          </IconButton>
          <IconButton
            label={review.clean ? "Показать пометки" : "Показать без пометок"}
            tooltipSide="top"
            size="md"
            active={review.clean}
            aria-pressed={review.clean}
            className="rounded-full"
            onClick={() => editor.commands.toggleAgentReviewClean()}
          >
            {review.clean ? (
              <EyeOff className="stroke-[1.95]" />
            ) : (
              <Eye className="stroke-[1.95]" />
            )}
          </IconButton>
          <span aria-hidden className="mx-0.5 h-[18px] w-px bg-hover" />
          <button
            type="button"
            onClick={rejectAll}
            className="h-[30px] cursor-pointer rounded-full px-2.5 text-ui hover:bg-hover"
          >
            Отклонить все
          </button>
          <button
            type="button"
            onClick={acceptAll}
            className="h-[30px] cursor-pointer rounded-full bg-foreground px-3 text-ui font-medium text-background hover:bg-foreground/85"
          >
            Принять все
          </button>
        </>
      ) : review.decided > 0 ? (
        <>
          <span className="inline-flex items-center gap-1.5 px-2 text-success">
            <Check aria-hidden className="size-3.5 stroke-[2.25]" />
            Файл проверен
          </span>
          <button
            type="button"
            onClick={() => {
              const file = otherFiles.find((item) => item.pending > 0);
              if (file) openOther(file);
            }}
            className="inline-flex h-[30px] cursor-pointer items-center gap-1 rounded-full bg-foreground px-3 text-ui font-medium text-background hover:bg-foreground/85"
          >
            Следующий файл
            <ChevronRight aria-hidden className="size-3 stroke-[2.6]" />
          </button>
        </>
      ) : null}
    </Island>
  );
}
