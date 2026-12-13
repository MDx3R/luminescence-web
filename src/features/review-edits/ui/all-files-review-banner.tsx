"use client";

import { useQueryClient } from "@tanstack/react-query";

import { getPendingEdits } from "@/entities/document";
import {
  countPendingFiles,
  formatEditsCountLabel,
  formatFilesCountLabel,
  syncReviewToDocumentCache,
} from "@/features/review-edits/model/review-helpers";
import { useReviewEditsStore } from "@/features/review-edits/model/store";
import { cn } from "@/shared/lib/utils";
import { useToastStore } from "@/shared/model/toast";
import { Button } from "@/shared/ui/button";
import { Icon } from "@/shared/ui/icon";

export interface AllFilesReviewBannerProps {
  onOpenFile?: (documentId: string) => void;
  className?: string;
}

/**
 * Верхняя полоса сводки правок внутри `Composer` (`bands` prop, `Edits.dc.html`):
 * «2 файла» + «Отклонить» / «Принять все» с раскрывающимся списком файлов и Undo-тостом.
 */
export function AllFilesReviewBanner({
  onOpenFile,
  className,
}: AllFilesReviewBannerProps) {
  const queryClient = useQueryClient();
  const showToast = useToastStore((state) => state.showToast);

  const review = useReviewEditsStore((state) => state.review);
  const allFilesExpanded = useReviewEditsStore(
    (state) => state.allFilesExpanded
  );
  const toggleAllFilesExpanded = useReviewEditsStore(
    (state) => state.toggleAllFilesExpanded
  );
  const acceptAllFiles = useReviewEditsStore((state) => state.acceptAllFiles);
  const rejectAllFiles = useReviewEditsStore((state) => state.rejectAllFiles);
  const restoreSnapshot = useReviewEditsStore((state) => state.restoreSnapshot);
  const switchFile = useReviewEditsStore((state) => state.switchFile);

  if (!review) return null;

  const pendingFilesCount = countPendingFiles(review);
  if (pendingFilesCount === 0) return null;

  const handleBulkDecision = (kind: "accept" | "reject") => {
    const result = kind === "accept" ? acceptAllFiles() : rejectAllFiles();
    if (!result) return;

    syncReviewToDocumentCache(queryClient, result.next.files);

    const toastText =
      kind === "accept"
        ? "Все правки в файлах приняты"
        : "Все правки в файлах отклонены";

    showToast(toastText, {
      label: "Отменить",
      onSelect: () => {
        const restored = restoreSnapshot(result.previous);
        syncReviewToDocumentCache(queryClient, restored.files);
      },
    });
  };

  const handleSelectFile = (documentId: string) => {
    switchFile(documentId);
    onOpenFile?.(documentId);
  };

  return (
    <div
      role="region"
      aria-label="Сводка правок по файлам"
      className={cn(
        "flex flex-col gap-[var(--space-2)] border-b border-line p-[var(--space-1-5)]",
        className
      )}
    >
      <div className="flex min-h-[var(--control-sm)] min-w-0 items-center gap-[var(--space-2)] px-[var(--space-2)]">
        <button
          type="button"
          aria-expanded={allFilesExpanded}
          onClick={toggleAllFilesExpanded}
          className="flex min-w-0 flex-1 cursor-pointer items-center gap-[var(--space-2)] border-0 bg-transparent p-0 text-left font-sans text-[length:var(--text-sm)] leading-[var(--leading-ui)] whitespace-nowrap text-ink"
        >
          <Icon
            name={allFilesExpanded ? "chevron-down" : "chevron-right"}
            size="sm"
            className="shrink-0 text-muted"
            aria-hidden
          />
          <span
            aria-hidden="true"
            className="size-[var(--space-2)] shrink-0 rounded-pill bg-wait"
          />
          <span className="min-w-0 truncate">
            {formatFilesCountLabel(pendingFilesCount)}
          </span>
        </button>

        <Button
          variant="ghost"
          size="sm"
          pill
          onClick={() => handleBulkDecision("reject")}
          className="shrink-0 whitespace-nowrap"
        >
          Отклонить
        </Button>
        <Button
          variant="primary"
          size="sm"
          pill
          onClick={() => handleBulkDecision("accept")}
          className="shrink-0 whitespace-nowrap"
        >
          Принять все
        </Button>
      </div>

      {allFilesExpanded ? (
        <div className="flex flex-col gap-[var(--space-0-5)]">
          {review.files.map((file) => {
            const pendingCount = getPendingEdits(file).length;
            if (pendingCount === 0) return null;
            const isActive = file.documentId === review.activeDocumentId;
            return (
              <button
                key={file.documentId}
                type="button"
                onClick={() => handleSelectFile(file.documentId)}
                className={cn(
                  "flex min-h-[var(--control-sm)] w-full cursor-pointer items-center gap-[var(--space-2)] rounded-sm border-0 bg-transparent px-[var(--space-2)] py-[var(--space-1)] text-left font-sans text-ui-row text-ink hover:bg-hover",
                  isActive && "bg-selected font-medium"
                )}
              >
                <Icon
                  name="file-text"
                  size="md"
                  className="flex-none text-muted"
                />
                <span className="min-w-0 flex-1 truncate">{file.name}</span>
                <span className="flex-none text-[length:var(--text-xs)] text-subtle tabular-nums">
                  {formatEditsCountLabel(pendingCount)}
                </span>
              </button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}
