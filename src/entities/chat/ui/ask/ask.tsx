"use client";

import type { KeyboardEvent } from "react";

import { cn } from "@/shared/lib/utils";
import { Button } from "@/shared/ui/button";
import { Icon } from "@/shared/ui/icon";
import { IconButton } from "@/shared/ui/icon-button";

export interface AskCardOption {
  label: string;
  sub?: string;
  recommended?: boolean;
  selected?: boolean;
  onSelect?: () => void;
}

export interface AskProps {
  label?: string;
  step?: number;
  total?: number;
  onPrev?: () => void;
  onNext?: () => void;
  question: string;
  multi?: boolean;
  options: readonly AskCardOption[];
  customValue?: string;
  onCustomChange?: (value: string) => void;
  onCustomKeyDown?: (event: KeyboardEvent<HTMLTextAreaElement>) => void;
  customPlaceholder?: string;
  customRows?: number;
  onSkip?: () => void;
  onSubmit?: () => void;
  canSubmit?: boolean;
  className?: string;
}

/** Карточка уточняющего вопроса агента (один или несколько вариантов + свой ответ). */
export function Ask({
  label = "Вопрос агента",
  step = 1,
  total = 1,
  onPrev,
  onNext,
  question,
  multi = false,
  options,
  customValue = "",
  onCustomChange,
  onCustomKeyDown,
  customPlaceholder = "Свой ответ…",
  customRows,
  onSkip,
  onSubmit,
  canSubmit,
  className,
}: AskProps) {
  const hasPager = total > 1;
  const filled = Boolean(customValue.trim());
  const rows = customRows ?? (customValue.length > 60 ? 2 : 1);

  return (
    <div
      role="group"
      aria-label={label}
      className={cn(
        "box-border flex w-full flex-col gap-[var(--space-3)] rounded-xl border border-line-control bg-surface p-[var(--space-4)] shadow-hairline",
        className
      )}
    >
      <div className="flex items-center gap-[var(--space-1-5)]">
        <span className="inline-flex items-center gap-[var(--space-2-5)]">
          <span
            aria-hidden="true"
            className="ml-[var(--space-1-5)] size-[var(--space-1-5)] flex-none rounded-pill bg-wait"
          />
          <span className="text-[length:var(--text-xs)] leading-[var(--leading-snug)] font-medium text-subtle">
            {label}
          </span>
        </span>
        {hasPager ? (
          <div className="ml-auto inline-flex items-center gap-[var(--space-1)]">
            <IconButton
              size="sm"
              label="Предыдущий вопрос"
              tooltip={false}
              disabled={step <= 1}
              onClick={onPrev}
            >
              <Icon name="chevron-left" size="sm" />
            </IconButton>
            <span className="text-[length:var(--text-xs)] leading-[var(--leading-snug)] font-medium text-subtle">
              {`${step} из ${total}`}
            </span>
            <IconButton
              size="sm"
              label="Следующий вопрос"
              tooltip={false}
              disabled={step >= total}
              onClick={onNext}
            >
              <Icon name="chevron-right" size="sm" />
            </IconButton>
          </div>
        ) : null}
      </div>

      <div className="mt-0">
        <div className="pb-[var(--space-2)] text-[length:var(--text-base)] leading-[var(--leading-normal)] font-medium">
          {question}
        </div>
        <div
          role="listbox"
          aria-label="Варианты ответа"
          aria-multiselectable={multi ? "true" : undefined}
          className="-mx-[var(--space-2)] flex flex-col"
        >
          {options.map((opt, idx) => (
            <button
              key={opt.label}
              type="button"
              role="option"
              aria-selected={Boolean(opt.selected)}
              onClick={opt.onSelect}
              className="flex w-full cursor-pointer items-start gap-[var(--space-2)] rounded-md border-0 bg-transparent p-[var(--space-2)] text-left font-[inherit] text-[length:var(--text-sm)] leading-[var(--leading-ui)] text-ink hover:bg-hover"
            >
              {multi ? (
                <span
                  aria-hidden="true"
                  className={cn(
                    "mt-[var(--space-1)] inline-flex size-[var(--icon-md)] shrink-0 items-center justify-center rounded-[var(--radius-check)] border-[length:var(--check-border)]",
                    opt.selected
                      ? "border-accent bg-accent text-surface"
                      : "border-line-check bg-surface"
                  )}
                >
                  {opt.selected ? <Icon name="check" size="12" /> : null}
                </span>
              ) : (
                <span
                  className={cn(
                    "mt-[var(--space-0-5)] inline-flex size-[var(--space-5)] flex-[0_0_var(--space-5)] items-center justify-center rounded-pill text-[length:var(--text-xs)] font-medium",
                    opt.selected
                      ? "bg-accent text-on-ink"
                      : "bg-hover text-muted"
                  )}
                >
                  {idx + 1}
                </span>
              )}
              <span className="min-w-0 flex-1">
                <span>
                  {opt.label}
                  {opt.recommended ? (
                    <span className="ml-[var(--space-1-5)] inline-flex h-[var(--icon-lg)] items-center rounded-pill bg-accent-tint px-[var(--space-2)] align-[1px] text-[length:var(--text-xs)] font-medium whitespace-nowrap text-accent-ink">
                      рекомендую
                    </span>
                  ) : null}
                </span>
                {opt.sub ? (
                  <span className="block text-[length:var(--text-xs)] leading-[var(--leading-snug)] text-subtle">
                    {opt.sub}
                  </span>
                ) : null}
              </span>
            </button>
          ))}
        </div>
      </div>

      <div
        className={cn(
          "flex gap-[var(--space-1-5)]",
          filled ? "flex-wrap content-start items-start" : "items-end"
        )}
      >
        <label
          className={cn(
            "flex min-w-0 flex-auto items-start gap-[var(--space-2)] border-0 bg-transparent py-[var(--space-1-5)]",
            filled && "shrink-0 basis-full pb-0"
          )}
        >
          <Icon
            name="pencil"
            size="sm"
            className="mt-0 inline-flex h-[var(--space-6)] w-[var(--space-5)] flex-[0_0_var(--space-5)] text-faint"
          />
          <textarea
            rows={rows}
            value={customValue}
            placeholder={customPlaceholder}
            onChange={
              onCustomChange
                ? (event) => onCustomChange(event.target.value)
                : undefined
            }
            readOnly={!onCustomChange}
            onKeyDown={onCustomKeyDown}
            className="m-0 w-full min-w-0 flex-auto resize-none overflow-hidden border-0 bg-transparent p-0 font-[inherit] text-[length:var(--text-sm)] leading-[var(--leading-normal)] text-ink outline-none placeholder:text-faint"
          />
        </label>
        <div
          className={cn(
            "ml-auto flex flex-none items-center gap-[var(--space-1-5)]",
            filled && "shrink-0"
          )}
        >
          {onSkip ? (
            <Button
              variant="ghost"
              onClick={onSkip}
              className="rounded-md text-muted"
            >
              Пропустить
            </Button>
          ) : null}
          {onSubmit ? (
            <Button
              variant="primary"
              disabled={canSubmit === false}
              onClick={onSubmit}
              className="rounded-md font-medium"
            >
              Ответить
            </Button>
          ) : null}
        </div>
      </div>
    </div>
  );
}
