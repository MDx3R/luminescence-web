"use client";

import { Icon } from "@/components/icon";
import { cn } from "@/lib/utils";

export type ReviewIslandProps = {
  tileInitial: string;
  fileLabel: string;
  checked?: boolean;
  positionLabel?: string;
  clean?: boolean;
  onFileMenu?: () => void;
  onPrev?: () => void;
  onNext?: () => void;
  onToggleClean?: () => void;
  onRejectAll?: () => void;
  onAcceptAll?: () => void;
  onNextFile?: () => void;
  className?: string;
};

/** Островок разбора правок агента по файлу. */
export function ReviewIsland({
  tileInitial,
  fileLabel,
  checked = false,
  positionLabel = "1 из 3",
  clean = false,
  onFileMenu,
  onPrev,
  onNext,
  onToggleClean,
  onRejectAll,
  onAcceptAll,
  onNextFile,
  className,
}: ReviewIslandProps) {
  return (
    <div
      className={cn(
        "inline-flex items-center gap-0.5 rounded-pill border border-line-strong bg-surface p-1 text-[14px] leading-[1.4] whitespace-nowrap shadow-pop",
        className
      )}
    >
      <button
        type="button"
        onClick={onFileMenu}
        className="inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-pill border-0 bg-transparent pr-2.5 pl-1.5 font-medium text-ink"
      >
        <span
          aria-hidden
          className="inline-flex size-5 shrink-0 items-center justify-center rounded-sm bg-amber-tint text-[10.5px] font-semibold text-amber"
        >
          {tileInitial}
        </span>
        <span>{fileLabel}</span>
        {!checked && (
          <Icon name="chevron-down" size="sm" className="text-subtle" />
        )}
      </button>
      <span aria-hidden className="h-[var(--icon-lg)] w-px shrink-0 bg-hover" />
      {checked ? (
        <>
          <span className="inline-flex items-center gap-1.5 px-2 font-medium text-success">
            <Icon name="check" size="md" />
            Файл проверен
          </span>
          <button
            type="button"
            onClick={onNextFile}
            className="inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-pill border-0 bg-ink px-3 font-medium text-on-ink"
          >
            Следующий файл
            <Icon name="chevron-right" size="sm" />
          </button>
        </>
      ) : (
        <>
          <button
            type="button"
            aria-label="Предыдущая правка"
            onClick={onPrev}
            className="inline-flex size-[var(--control-sm)] cursor-pointer items-center justify-center rounded-pill border-0 bg-transparent p-0 text-muted"
          >
            <Icon name="chevron-left" size="md" />
          </button>
          <span className="min-w-[44px] text-center text-muted tabular-nums">
            {positionLabel}
          </span>
          <button
            type="button"
            aria-label="Следующая правка"
            onClick={onNext}
            className="inline-flex size-[var(--control-sm)] cursor-pointer items-center justify-center rounded-pill border-0 bg-transparent p-0 text-muted"
          >
            <Icon name="chevron-right" size="md" />
          </button>
          <button
            type="button"
            aria-label="Показать без пометок"
            aria-pressed={clean}
            onClick={onToggleClean}
            className="inline-flex size-[var(--control-sm)] cursor-pointer items-center justify-center rounded-pill border-0 bg-transparent p-0 text-muted"
          >
            <Icon name="eye" size="md" />
          </button>
          <span
            aria-hidden
            className="h-[var(--icon-lg)] w-px shrink-0 bg-hover"
          />
          <button
            type="button"
            onClick={onRejectAll}
            className="inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-pill border-0 bg-transparent px-2.5 font-normal text-ink"
          >
            Отклонить все
          </button>
          <button
            type="button"
            onClick={onAcceptAll}
            className="inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-pill border-0 bg-ink px-3 font-medium text-on-ink"
          >
            Принять все
          </button>
        </>
      )}
    </div>
  );
}
