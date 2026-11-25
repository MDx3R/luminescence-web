"use client";

import type { Editor } from "@tiptap/core";
import { useEditorState } from "@tiptap/react";

import { Icon } from "@/components/icon";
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
import {
  REVIEW_TOAST_MS,
  useAgentReviewActions,
} from "@/features/documents/editor/use-agent-review";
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
      `Откроются «${file.name}»: ${formatCount(file.pending, EDIT_FORMS)}, тот же островок`,
      { ms: REVIEW_TOAST_MS }
    );
  }

  return (
    <Island>
      <Menu>
        <Tooltip>
          <TooltipTrigger
            render={<MenuTrigger />}
            aria-label="Файлы с правками"
            className="text-foreground inline-flex h-[30px] cursor-pointer items-center gap-1.5 rounded-full pr-2 pl-1.5 text-ui font-medium hover:bg-hover"
          >
            <Icon name="quick-actions" size="md" />
            <span className="max-w-[170px] truncate">{fileName}</span>
            <span className="text-subtle-foreground font-normal tabular-nums">
              1 из {fileCount}
            </span>
            <Icon
              name="chevron-down"
              size="sm"
              className="text-subtle-foreground"
            />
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
          <div className="text-meta text-subtle-foreground px-2 pt-1.5 pb-1">
            Файлы с правками
          </div>
          <MenuItem
            className="bg-separator data-highlighted:bg-separator"
            onClick={() => {
              const id = review.currentId ?? review.ids[0];
              if (id) editor.commands.focusAgentChange(id);
            }}
          >
            <Icon name="document" size="md" className="text-muted-foreground" />
            <span className="min-w-0 flex-1 truncate">{fileName}</span>
            {review.ids.length > 0 && (
              <span aria-hidden className="bg-warning size-1.5 rounded-full" />
            )}
            <span className="text-label text-subtle-foreground">
              {reviewFileMeta(review.ids.length)}
            </span>
          </MenuItem>
          {otherFiles.map((file) => (
            <MenuItem
              key={file.name}
              className="data-highlighted:bg-chrome"
              onClick={() => openOther(file)}
            >
              <Icon
                name="document"
                size="md"
                className="text-muted-foreground"
              />
              <span className="min-w-0 flex-1 truncate">{file.name}</span>
              {file.pending > 0 && (
                <span
                  aria-hidden
                  className="bg-warning size-1.5 rounded-full"
                />
              )}
              <span className="text-label text-subtle-foreground">
                {reviewFileMeta(file.pending)}
              </span>
            </MenuItem>
          ))}
        </MenuContent>
      </Menu>
      <span aria-hidden className="mx-0.5 h-[18px] w-px bg-hover" />
      {review.ids.length > 0 ? (
        <>
          <IconButton
            label="Предыдущая правка"
            tooltipSide="top"
            size="md"
            className="rounded-full"
            onClick={() => step(-1)}
          >
            <Icon name="chevron-left" size="md" />
          </IconButton>
          <span className="text-body-foreground min-w-11 text-center text-ui tabular-nums">
            {index + 1} из {review.ids.length}
          </span>
          <IconButton
            label="Следующая правка"
            tooltipSide="top"
            size="md"
            className="rounded-full"
            onClick={() => step(1)}
          >
            <Icon name="chevron-right" size="md" />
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
              <Icon name="eye-off" size="md" />
            ) : (
              <Icon name="eye" size="md" />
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
            className="bg-foreground text-background hover:bg-foreground/85 h-[30px] cursor-pointer rounded-full px-3 text-ui font-medium"
          >
            Принять все
          </button>
        </>
      ) : (
        <>
          <span className="inline-flex items-center gap-1.5 px-2 text-success">
            <Icon name="check" size="md" aria-hidden />
            Файл проверен
          </span>
          <button
            type="button"
            onClick={() => {
              const file = otherFiles.find((item) => item.pending > 0);
              if (file) openOther(file);
            }}
            className="bg-foreground text-background hover:bg-foreground/85 inline-flex h-[30px] cursor-pointer items-center gap-1 rounded-full px-3 text-ui font-medium"
          >
            Следующий файл
            <Icon name="chevron-right" size="sm" aria-hidden />
          </button>
        </>
      )}
    </Island>
  );
}
