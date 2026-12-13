"use client";

import { useQueryClient } from "@tanstack/react-query";

import {
  type DocumentEditSuggestion,
  getActiveReviewFile,
  getPendingEdits,
  ReviewIsland,
} from "@/entities/document";
import { syncReviewToDocumentCache } from "@/features/review-edits/model/review-helpers";
import { useReviewEditsStore } from "@/features/review-edits/model/store";
import { cn } from "@/shared/lib/utils";
import { useToastStore } from "@/shared/model/toast";
import { Tile } from "@/shared/ui/tile";

export interface InlineEditsListProps {
  /** Показывать ли расширенный островок `suggested-edit` с именем агента вместо компактного `above-edit`. */
  showAgentBadge?: boolean;
  onRetryEdit?: (edit: DocumentEditSuggestion) => void;
  className?: string;
}

/**
 * Инлайн-список ожидающих правок агента внутри документа.
 * Показывает зачёркнутое удалённое, подсвеченное добавленное, сиреневую полосу
 * на полях и островок `above-edit` / `suggested-edit` рядом с правкой.
 */
export function InlineEditsList({
  showAgentBadge = false,
  onRetryEdit,
  className,
}: InlineEditsListProps) {
  const queryClient = useQueryClient();
  const showToast = useToastStore((state) => state.showToast);

  const review = useReviewEditsStore((state) => state.review);
  const acceptOne = useReviewEditsStore((state) => state.acceptOne);
  const rejectOne = useReviewEditsStore((state) => state.rejectOne);
  const undoLast = useReviewEditsStore((state) => state.undoLast);

  if (!review) return null;

  const activeFile = getActiveReviewFile(review);
  if (!activeFile) return null;

  const pendingEdits = getPendingEdits(activeFile);
  if (pendingEdits.length === 0) return null;

  const handleUndo = () => {
    const reverted = undoLast();
    if (reverted) {
      syncReviewToDocumentCache(queryClient, reverted.files);
    }
  };

  const handleAccept = (editId: string) => {
    const next = acceptOne(editId);
    if (!next) return;
    syncReviewToDocumentCache(queryClient, next.files);
    showToast("Правка принята", { label: "Отменить", onSelect: handleUndo });
  };

  const handleReject = (editId: string) => {
    const next = rejectOne(editId);
    if (!next) return;
    syncReviewToDocumentCache(queryClient, next.files);
    showToast("Правка отклонена", { label: "Отменить", onSelect: handleUndo });
  };

  return (
    <section
      aria-label="Предложенные правки агента"
      className={cn("flex flex-col gap-[var(--space-3)]", className)}
    >
      {pendingEdits.map((edit) => {
        const isCurrent = review.currentEditId === edit.id;
        return (
          <div
            key={edit.id}
            className={cn(
              "relative rounded-md border border-line bg-surface px-[var(--space-4)] py-[var(--space-3)] pl-[var(--space-4)] text-body-sm text-ink",
              "before:absolute before:top-[var(--space-2)] before:bottom-[var(--space-2)] before:left-0 before:w-[var(--gutter-w)] before:rounded-pill before:bg-ai-line",
              isCurrent && !review.cleanView && "ring-2 ring-ai-line"
            )}
          >
            <div className="mb-[var(--space-2)] flex items-center justify-between gap-[var(--space-2)]">
              <span className="text-[length:var(--text-xs)] font-medium text-subtle">
                {edit.agentName
                  ? `Правка · ${edit.agentName}`
                  : "Правка агента"}
              </span>
              <ReviewIsland
                mode={
                  showAgentBadge && edit.agentName
                    ? "suggested-edit"
                    : "above-edit"
                }
                agent={
                  showAgentBadge && edit.agentName
                    ? {
                        name: edit.agentName,
                        tile: (
                          <Tile size="xs" tone={edit.agentTone ?? "accent"}>
                            {edit.agentInitial ??
                              edit.agentName.slice(0, 1).toUpperCase()}
                          </Tile>
                        ),
                      }
                    : undefined
                }
                onRetry={onRetryEdit ? () => onRetryEdit(edit) : undefined}
                onAccept={() => handleAccept(edit.id)}
                onReject={() => handleReject(edit.id)}
              />
            </div>

            <p className="m-0 leading-[var(--leading-relaxed)]">
              {edit.prefix ? <span>{edit.prefix}</span> : null}
              {!review.cleanView && edit.deleted ? (
                <del className="mr-[var(--space-1)] rounded-sm bg-diff-del-tint px-[var(--space-1)] text-diff-del line-through">
                  {edit.deleted}
                </del>
              ) : null}
              {edit.inserted ? (
                <ins
                  className={cn(
                    "no-underline",
                    !review.cleanView &&
                      "rounded-sm bg-success-tint px-[var(--space-1)] text-diff-add"
                  )}
                >
                  {edit.inserted}
                </ins>
              ) : null}
            </p>
          </div>
        );
      })}
    </section>
  );
}
