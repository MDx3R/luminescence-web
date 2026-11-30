"use client";

import { useState } from "react";

import { Icon } from "@/components/icon";
import type { FileEdit } from "@/features/chats/model";
import { formatCount } from "@/lib/plural";
import { toggleInSet } from "@/lib/toggle";
import { cn } from "@/lib/utils";
import { FILE_FORMS, LINE_FORMS } from "@/lib/word-forms";

/** Подпись изменения справа от пути: «не сохранено», «в версии v3». */
export type EditNote = { text: string; tone: "pending" | "saved" };

export type DiffLine = {
  sign: "+" | "-" | "ctx";
  text: string;
};

function DiffBlock({
  lines,
  standalone = false,
  hiddenLines,
}: {
  lines: readonly DiffLine[];
  standalone?: boolean;
  hiddenLines?: number;
}) {
  return (
    <div
      className={cn(
        "overflow-hidden rounded-md bg-bg py-1.5 font-mono text-[12px] leading-[1.6]",
        standalone ? "mx-3 my-2" : "mx-1.5 mb-2"
      )}
    >
      {lines.map((line, index) => (
        <div
          key={index}
          className={cn(
            "flex gap-1.5 pr-2.5 pl-2",
            line.sign === "+" && "bg-success-tint text-diff-add",
            line.sign === "-" && "bg-diff-del-tint text-diff-del",
            line.sign === "ctx" && "text-muted"
          )}
        >
          <span
            aria-hidden
            className="w-2 shrink-0 select-none"
          >
            {line.sign === "+" ? "+" : line.sign === "-" ? "−" : " "}
          </span>
          <span className="min-w-0 flex-1 break-words whitespace-pre-wrap">
            {line.text}
          </span>
        </div>
      ))}
      {hiddenLines !== undefined && (
        <p className="pt-0.5 pr-2.5 pl-[22px] font-sans text-subtle">
          ещё {formatCount(hiddenLines, LINE_FORMS)}
        </p>
      )}
    </div>
  );
}

/** Одиночная правка в ответе (обычная или ожидающая решения). */
export function SingleFileEdit({
  title,
  lines,
  added,
  removed,
  pending = false,
  onNavigate,
  onRevert,
  onReject,
  onAccept,
}: {
  title: string;
  lines: readonly DiffLine[];
  added?: number;
  removed?: number;
  pending?: boolean;
  onNavigate?: () => void;
  onRevert?: () => void;
  onReject?: () => void;
  onAccept?: () => void;
}) {
  return (
    <section
      aria-label={title}
      className="w-full overflow-hidden rounded-lg border border-line bg-surface"
    >
      <div className="flex min-h-[var(--row-h)] items-center gap-2 border-b border-fill px-3 py-1.5 text-[14px] leading-[1.4] font-medium text-ink">
        {pending ? (
          <span
            aria-hidden
            className="size-1.5 shrink-0 rounded-pill bg-wait"
          />
        ) : (
          <span aria-hidden className="inline-flex shrink-0 text-muted">
            <Icon name="document" size="md" />
          </span>
        )}
        <span className="min-w-0 flex-1 truncate">{title}</span>
        {pending ? (
          <span className="shrink-0 text-[12px] leading-[1.35] text-subtle">
            Ждёт решения
          </span>
        ) : (
          <>
            {added !== undefined && (
              <span className="shrink-0 text-[12px] leading-[1.35] text-success tabular-nums">
                +{added}
              </span>
            )}
            {removed !== undefined && removed > 0 && (
              <span className="shrink-0 text-[12px] leading-[1.35] text-danger tabular-nums">
                −{removed}
              </span>
            )}
            <div className="inline-flex shrink-0 items-center gap-1.5">
              <button
                type="button"
                onClick={onNavigate}
                className="inline-flex h-[var(--seg-h)] cursor-pointer items-center gap-1 rounded-pill border border-transparent bg-transparent px-2.5 text-[12px] leading-[1.35] font-medium text-muted"
              >
                Перейти
              </button>
              <button
                type="button"
                onClick={onRevert}
                className="inline-flex h-[var(--seg-h)] cursor-pointer items-center gap-1 rounded-pill border border-line-strong bg-surface px-2.5 text-[12px] leading-[1.35] font-medium text-ink"
              >
                <Icon name="undo-2" size="sm" />
                Вернуть
              </button>
            </div>
          </>
        )}
      </div>
      <DiffBlock lines={lines} standalone />
      {pending && (
        <div className="flex items-center justify-end gap-1.5 px-3 pb-2.5">
          <button
            type="button"
            onClick={onReject}
            className="inline-flex h-[var(--seg-h)] cursor-pointer items-center gap-1 rounded-pill border border-transparent bg-transparent px-2.5 text-[12px] leading-[1.35] font-medium text-muted"
          >
            Отклонить
          </button>
          <button
            type="button"
            onClick={onAccept}
            className="inline-flex h-[var(--seg-h)] cursor-pointer items-center gap-1 rounded-pill border border-transparent bg-ink px-2.5 text-[12px] leading-[1.35] font-medium text-on-ink"
          >
            Принять
          </button>
        </div>
      )}
    </section>
  );
}

/**
 * Изменения файлов в ответе: путь, сколько строк добавлено и удалено,
 * первые строки диффа. Изменение можно откатить и вернуть.
 */
export function FileEdits({
  edits,
  reverted,
  onToggleRevert,
  noteFor,
  pendingIds,
  onRejectAll,
  onAcceptAll,
}: {
  edits: FileEdit[];
  reverted: ReadonlySet<string>;
  onToggleRevert: (edit: FileEdit) => void;
  noteFor?: (edit: FileEdit) => EditNote | undefined;
  pendingIds?: ReadonlySet<string>;
  onRejectAll?: () => void;
  onAcceptAll?: () => void;
}) {
  const scope = edits.every((edit) => edit.target === "source")
    ? "в источнике"
    : "в папке";
  // Как в макете: первое изменение раскрыто.
  const [openIds, setOpenIds] = useState(
    () => new Set(edits.slice(0, 1).map((edit) => edit.id))
  );

  return (
    <section
      aria-label={`Изменения ${scope}`}
      className="w-full overflow-hidden rounded-lg border border-line bg-surface"
    >
      <div className="flex min-h-[var(--row-h)] items-center gap-2 border-b border-fill px-3 py-1.5 text-[14px] leading-[1.4] font-medium text-ink">
        <span aria-hidden className="inline-flex shrink-0 text-muted">
          <Icon name="document" size="md" />
        </span>
        <span className="min-w-0 flex-1 truncate">
          Изменения {scope} · {formatCount(edits.length, FILE_FORMS)}
        </span>
        {(onRejectAll || onAcceptAll) && (
          <div className="inline-flex shrink-0 items-center gap-1.5">
            {onRejectAll && (
              <button
                type="button"
                onClick={onRejectAll}
                className="inline-flex h-[var(--seg-h)] cursor-pointer items-center gap-1 rounded-pill border border-transparent bg-transparent px-2.5 text-[12px] leading-[1.35] font-medium text-muted"
              >
                Отклонить все
              </button>
            )}
            {onAcceptAll && (
              <button
                type="button"
                onClick={onAcceptAll}
                className="inline-flex h-[var(--seg-h)] cursor-pointer items-center gap-1 rounded-pill border border-transparent bg-ink px-2.5 text-[12px] leading-[1.35] font-medium text-on-ink"
              >
                Принять все
              </button>
            )}
          </div>
        )}
      </div>
      <div>
        {edits.map((edit, index) => {
          const isReverted = reverted.has(edit.id);
          const isPending = pendingIds?.has(edit.id) ?? false;
          const open = openIds.has(edit.id);
          const note = isReverted ? undefined : noteFor?.(edit);
          return (
            <div
              key={edit.id}
              className={cn("px-0.5", index > 0 && "border-t border-fill")}
            >
              <div className="flex items-center gap-0.5 py-0.5 pr-1">
                <button
                  type="button"
                  aria-expanded={open}
                  onClick={() => setOpenIds((ids) => toggleInSet(ids, edit.id))}
                  className="flex min-w-0 flex-1 cursor-pointer items-center gap-1.5 rounded-sm border-0 bg-transparent p-1.5 text-left text-ink"
                >
                  <span
                    aria-hidden
                    className={cn(
                      "inline-flex shrink-0 text-muted",
                      open && "rotate-90"
                    )}
                  >
                    <Icon name="chevron-right" size="sm" />
                  </span>
                  <span
                    className={cn(
                      "min-w-0 flex-1 truncate font-mono text-[12px] leading-[1.35] text-ink",
                      isReverted && "text-subtle line-through"
                    )}
                  >
                    {edit.path}
                  </span>
                  {isReverted ? (
                    <span className="shrink-0 text-[12px] leading-[1.35] text-subtle tabular-nums">
                      откачено
                    </span>
                  ) : isPending ? (
                    <>
                      <span
                        aria-hidden
                        className="size-1.5 shrink-0 rounded-pill bg-wait"
                      />
                      <span className="shrink-0 text-[12px] leading-[1.35] text-subtle tabular-nums">
                        ждёт
                      </span>
                    </>
                  ) : (
                    <>
                      <span className="shrink-0 text-[12px] leading-[1.35] text-success tabular-nums">
                        +{edit.added}
                      </span>
                      {edit.removed > 0 && (
                        <span className="shrink-0 text-[12px] leading-[1.35] text-danger tabular-nums">
                          −{edit.removed}
                        </span>
                      )}
                      {note && (
                        <span
                          className={cn(
                            "shrink-0 text-[12px] leading-[1.35]",
                            note.tone === "pending"
                              ? "text-wait-ink"
                              : "text-success"
                          )}
                        >
                          {note.text}
                        </span>
                      )}
                    </>
                  )}
                </button>
                <button
                  type="button"
                  aria-label={`Открыть ${edit.path}`}
                  className="inline-flex size-[var(--seg-h)] shrink-0 cursor-pointer items-center justify-center rounded-sm border-0 bg-transparent p-0 text-muted"
                >
                  <Icon name="arrow-up-right" size="md" />
                </button>
                <button
                  type="button"
                  aria-label={
                    isReverted
                      ? "Вернуть изменения"
                      : "Откатить изменения в файле"
                  }
                  onClick={() => onToggleRevert(edit)}
                  className="inline-flex size-[var(--seg-h)] shrink-0 cursor-pointer items-center justify-center rounded-sm border-0 bg-transparent p-0 text-muted"
                >
                  <Icon name="undo-2" size="md" />
                </button>
              </div>
              {open && !isReverted && (
                <DiffBlock lines={edit.lines} hiddenLines={edit.hiddenLines} />
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
