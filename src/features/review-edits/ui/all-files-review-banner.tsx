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
 * Сводная строка над полем ввода чата папки («2 файла» + «Отклонить» / «Принять все»)
 * согласно доске Edits.dc.html. Пакетное решение сопровождается тостом «Отменить»,
 * восстанавливающим точный снимок состояния до решения.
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
        "mx-[var(--space-3)] mt-[var(--space-2)] overflow-hidden rounded-lg border border-line bg-surface",
        className
      )}
    >
      <div className="flex min-h-[var(--row-h)] items-center gap-[var(--space-2)] px-[var(--space-3)] py-[var(--space-1-5)]">
        <button
          type="button"
          aria-expanded={allFilesExpanded}
          onClick={toggleAllFilesExpanded}
          className="flex min-w-0 flex-1 cursor-pointer items-center gap-[var(--space-1-5)] border-0 bg-transparent p-0 text-left font-sans text-ui-row font-medium text-ink"
        >
          <span
            aria-hidden="true"
            className="size-[var(--space-1-5)] flex-none rounded-pill bg-wait"
          />
          <span className="truncate">
            {formatFilesCountLabel(pendingFilesCount)}
          </span>
          <Icon
            name={allFilesExpanded ? "chevron-down" : "chevron-right"}
            size="sm"
            className="flex-none text-muted"
          />
        </button>

        <div className="flex flex-none items-center gap-[var(--space-1)]">
          <Button
            variant="ghost"
            size="sm"
            pill
            onClick={() => handleBulkDecision("reject")}
          >
            Отклонить
          </Button>
          <Button
            variant="primary"
            size="sm"
            pill
            onClick={() => handleBulkDecision("accept")}
          >
            Принять все
          </Button>
        </div>
      </div>

      {allFilesExpanded ? (
        <div className="border-t border-fill py-[var(--space-1)]">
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
                  "flex min-h-[var(--control-sm)] w-full cursor-pointer items-center gap-[var(--space-2)] border-0 bg-transparent px-[var(--space-3)] py-[var(--space-1)] text-left font-sans text-ui-row text-ink hover:bg-hover",
                  isActive && "bg-selected font-medium"
                )}
              >
                <Icon
                  name="file-text"
                  size="sm"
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
