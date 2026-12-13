"use client";

import { useQueryClient } from "@tanstack/react-query";

import {
  getEditPositionLabel,
  getFilePositionLabel,
  getPendingEdits,
  getReviewFlowMode,
  ReviewIsland,
  type ReviewIslandAgent,
} from "@/entities/document";
import {
  formatEditsCountLabel,
  syncReviewToDocumentCache,
} from "@/features/review-edits/model/review-helpers";
import { useReviewEditsStore } from "@/features/review-edits/model/store";
import { cn } from "@/shared/lib/utils";
import { useToastStore } from "@/shared/model/toast";
import { Icon } from "@/shared/ui/icon";
import { MenuSurface, type MenuSurfaceItem } from "@/shared/ui/menu";

export interface DocumentReviewIslandProps {
  /** Необязательный ведущий чип агента (если не передан — показывается имя и позиция файла). */
  agent?: Omit<ReviewIslandAgent, "onClick">;
  onSelectDocument?: (documentId: string) => void;
  className?: string;
}

/**
 * Нижний плавающий островок ревью правок по текущему файлу (`ReviewIsland`).
 * Поддерживает навигацию по правкам, переключение файлов, «без пометок»,
 * «Отклонить в файле» / «Принять в файле» и «Следующий файл» с Undo-тостом.
 */
export function DocumentReviewIsland({
  agent,
  onSelectDocument,
  className,
}: DocumentReviewIslandProps) {
  const queryClient = useQueryClient();
  const showToast = useToastStore((state) => state.showToast);

  const review = useReviewEditsStore((state) => state.review);
  const fileMenuOpen = useReviewEditsStore((state) => state.fileMenuOpen);
  const setFileMenuOpen = useReviewEditsStore((state) => state.setFileMenuOpen);
  const prevEdit = useReviewEditsStore((state) => state.prevEdit);
  const nextEdit = useReviewEditsStore((state) => state.nextEdit);
  const toggleClean = useReviewEditsStore((state) => state.toggleClean);
  const acceptInActiveFile = useReviewEditsStore(
    (state) => state.acceptInActiveFile
  );
  const rejectInActiveFile = useReviewEditsStore(
    (state) => state.rejectInActiveFile
  );
  const undoLast = useReviewEditsStore((state) => state.undoLast);
  const switchFile = useReviewEditsStore((state) => state.switchFile);
  const nextPendingFile = useReviewEditsStore((state) => state.nextPendingFile);

  if (!review) return null;

  const flowMode = getReviewFlowMode(review);
  if (flowMode === "all-done") return null;

  const fileLabel = getFilePositionLabel(review);
  const countLabel = getEditPositionLabel(review);

  const handleUndo = () => {
    const reverted = undoLast();
    if (reverted) {
      syncReviewToDocumentCache(queryClient, reverted.files);
    }
  };

  const handleAcceptInFile = () => {
    const next = acceptInActiveFile();
    if (!next) return;
    syncReviewToDocumentCache(queryClient, next.files);
    showToast("Правки в файле приняты", {
      label: "Отменить",
      onSelect: handleUndo,
    });
  };

  const handleRejectInFile = () => {
    const next = rejectInActiveFile();
    if (!next) return;
    syncReviewToDocumentCache(queryClient, next.files);
    showToast("Правки в файле отклонены", {
      label: "Отменить",
      onSelect: handleUndo,
    });
  };

  const handleSelectFile = (documentId: string) => {
    switchFile(documentId);
    onSelectDocument?.(documentId);
  };

  const handleNextFile = () => {
    nextPendingFile();
    const updated = useReviewEditsStore.getState().review;
    if (updated?.activeDocumentId) {
      onSelectDocument?.(updated.activeDocumentId);
    }
  };

  const fileItems: MenuSurfaceItem[] = review.files.map((file) => {
    const pendingCount = getPendingEdits(file).length;
    return {
      id: file.documentId,
      icon: "file-text",
      label: file.name,
      meta: pendingCount > 0 ? formatEditsCountLabel(pendingCount) : "Проверен",
      selected: file.documentId === review.activeDocumentId,
      onClick: () => handleSelectFile(file.documentId),
    };
  });

  return (
    <div
      className={cn("relative inline-flex flex-col items-center", className)}
    >
      {fileMenuOpen ? (
        <div className="absolute bottom-[calc(100%+var(--space-2))] left-0 z-30">
          <MenuSurface aria-label="Файлы с правками" items={fileItems} />
        </div>
      ) : null}

      <ReviewIsland
        mode={flowMode === "file-checked" ? "file-checked" : "reviewing"}
        agent={
          agent
            ? {
                ...agent,
                onClick: () => setFileMenuOpen(!fileMenuOpen),
              }
            : fileLabel
              ? {
                  tile: <Icon name="file-text" size="sm" />,
                  name: fileLabel,
                  showChevron: review.files.length > 1,
                  onClick: () => setFileMenuOpen(!fileMenuOpen),
                }
              : undefined
        }
        count={countLabel}
        onPrev={prevEdit}
        onNext={nextEdit}
        cleanView={review.cleanView}
        onToggleCleanView={toggleClean}
        onRejectAll={handleRejectInFile}
        onAcceptAll={handleAcceptInFile}
        onNextFile={handleNextFile}
      />
    </div>
  );
}
