"use client";

import type { KeyboardEvent, ReactNode } from "react";

import { cn } from "@/shared/lib/utils";
import { Button } from "@/shared/ui/button";
import { Icon } from "@/shared/ui/icon";
import { IconButton } from "@/shared/ui/icon-button";
import { ListRow } from "@/shared/ui/list-row";

export type PermissionFileItem = {
  name: string;
  meta?: string;
  hover?: boolean;
  onClick?: () => void;
};

export type PermissionProps = {
  label?: string;
  step?: number;
  total?: number;
  onPrev?: () => void;
  onNext?: () => void;
  icon?: ReactNode;
  title: string;
  subtitle?: string;
  files?: readonly PermissionFileItem[];
  danger?: boolean;
  noteValue?: string;
  noteRows?: number;
  notePlaceholder?: string;
  onNoteChange?: (value: string) => void;
  onNoteKeyDown?: (event: KeyboardEvent<HTMLTextAreaElement>) => void;
  rejectLabel?: string;
  allowLabel?: string;
  onReject?: () => void;
  onAllow?: () => void;
  className?: string;
};

/** Карточка подтверждения действия агента в чате (безопасного или опасного). */
export function Permission({
  label = "Подтверждение",
  step = 1,
  total = 1,
  onPrev,
  onNext,
  icon,
  title,
  subtitle,
  files,
  danger = false,
  noteValue = "",
  noteRows,
  notePlaceholder = "Уточнить или предложить другой путь…",
  onNoteChange,
  onNoteKeyDown,
  rejectLabel = "Отклонить",
  allowLabel,
  onReject,
  onAllow,
  className,
}: PermissionProps) {
  const hasPager = total > 1;
  const filled = Boolean(noteValue.trim());
  const rows = noteRows ?? (noteValue.length > 60 ? 2 : 1);
  const resolvedAllowLabel = allowLabel ?? (danger ? "Удалить" : "Разрешить");

  return (
    <div
      role="group"
      aria-label={label || "Подтверждение действия"}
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
              label="Предыдущий"
              tooltip={false}
              disabled={step <= 1}
              onClick={onPrev}
            >
              <Icon name="chevron-left" size="sm" aria-hidden />
            </IconButton>
            <span className="text-[length:var(--text-xs)] leading-[var(--leading-snug)] font-medium text-subtle">
              {`${step} из ${total}`}
            </span>
            <IconButton
              size="sm"
              label="Следующий"
              tooltip={false}
              disabled={step >= total}
              onClick={onNext}
            >
              <Icon name="chevron-right" size="sm" aria-hidden />
            </IconButton>
          </div>
        ) : null}
      </div>

      <div className="mt-0 flex items-start gap-[var(--space-2)] p-0">
        {icon ?? null}
        <div className="flex min-w-0 flex-1 flex-col gap-[var(--space-0-5)] pt-[var(--space-0-5)]">
          <h2 className="m-0 text-[length:var(--text-base)] leading-[var(--leading-ui)] font-semibold text-ink">
            {title}
          </h2>
          {subtitle ? (
            <div className="text-[length:var(--text-sm)] leading-[var(--leading-ui)] text-subtle">
              {subtitle}
            </div>
          ) : null}
        </div>
      </div>

      {files && files.length > 0 ? (
        <div className="flex flex-col">
          {files.map((file) => (
            <ListRow
              key={file.name}
              hover={file.hover}
              leading={<Icon name="document" size="md" aria-hidden />}
              title={file.name}
              meta={file.meta}
              onClick={file.onClick}
              className="pr-[var(--space-2)] pl-[var(--space-1-5)]"
            />
          ))}
        </div>
      ) : null}

      <div
        className={cn(
          "flex gap-[var(--space-1-5)]",
          filled ? "flex-wrap content-start items-start" : "items-end"
        )}
      >
        <label
          className={cn(
            "flex min-w-0 flex-1 items-start gap-[var(--space-2)] border-0 bg-transparent py-[var(--space-1-5)]",
            filled && "shrink-0 basis-full pb-0"
          )}
        >
          <Icon
            name="pencil"
            size="sm"
            className="h-[var(--space-6)] w-[var(--space-5)] flex-none text-faint"
            aria-hidden
          />
          <textarea
            rows={rows}
            value={noteValue}
            readOnly={!onNoteChange}
            aria-label={notePlaceholder}
            placeholder={notePlaceholder}
            onChange={
              onNoteChange
                ? (event) => onNoteChange(event.target.value)
                : undefined
            }
            onKeyDown={onNoteKeyDown}
            className="m-0 w-full min-w-0 flex-1 resize-none overflow-hidden border-0 bg-transparent p-0 font-[inherit] text-[length:var(--text-sm)] leading-[var(--leading-normal)] text-ink outline-none placeholder:text-faint"
          />
        </label>
        <div
          className={cn(
            "ml-auto flex flex-none items-center gap-[var(--space-1-5)]",
            filled && "shrink-0"
          )}
        >
          <Button
            variant="ghost"
            onClick={onReject}
            className="rounded-md text-muted"
          >
            {rejectLabel}
          </Button>
          <Button
            variant={danger ? "danger-fill" : "primary"}
            onClick={onAllow}
            className="rounded-md font-medium"
          >
            {resolvedAllowLabel}
          </Button>
        </div>
      </div>
    </div>
  );
}
