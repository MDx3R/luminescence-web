"use client";

import { useState } from "react";

import { Icon } from "@/components/icon";
import { IconButton } from "@/components/ui/icon-button";
import type { FileEdit } from "@/features/chats/model";
import { formatCount } from "@/lib/plural";
import { toggleInSet } from "@/lib/toggle";
import { cn } from "@/lib/utils";
import { FILE_FORMS, LINE_FORMS } from "@/lib/word-forms";

/** Подпись изменения справа от пути: «не сохранено», «в версии v3». */
export type EditNote = { text: string; tone: "pending" | "saved" };

/**
 * Изменения файлов в ответе: путь, сколько строк добавлено и удалено,
 * первые строки диффа. Изменение можно откатить и вернуть.
 */
export function FileEdits({
  edits,
  reverted,
  onToggleRevert,
  noteFor,
}: {
  edits: FileEdit[];
  reverted: ReadonlySet<string>;
  onToggleRevert: (edit: FileEdit) => void;
  noteFor?: (edit: FileEdit) => EditNote | undefined;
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
      className="border-line overflow-hidden rounded-lg border bg-surface"
    >
      <h4 className="border-line text-ui-meta text-muted border-b px-2.5 py-1.5 font-normal">
        Изменения {scope} · {formatCount(edits.length, FILE_FORMS)}
      </h4>
      <ul>
        {edits.map((edit, index) => {
          const isReverted = reverted.has(edit.id);
          const open = openIds.has(edit.id);
          const note = isReverted ? undefined : noteFor?.(edit);
          return (
            <li
              key={edit.id}
              className={cn(index > 0 && "border-line border-t")}
            >
              <div className="flex items-center gap-0.5 py-0.5 pr-1">
                <button
                  type="button"
                  aria-expanded={open}
                  onClick={() => setOpenIds((ids) => toggleInSet(ids, edit.id))}
                  className="flex min-w-0 flex-1 cursor-pointer items-center gap-1.5 rounded-md px-1.5 py-[5px] text-left hover:bg-hover"
                >
                  <Icon
                    name="chevron-right"
                    size="md"
                    aria-hidden
                    className={cn(
                      "text-muted size-3 shrink-0 stroke-[2.2] transition-transform",
                      open && "rotate-90"
                    )}
                  />
                  <span
                    className={cn(
                      "text-ui-meta min-w-0 flex-1 truncate font-mono",
                      isReverted && "text-subtle line-through"
                    )}
                  >
                    {edit.path}
                  </span>
                  {isReverted ? (
                    <span className="text-ui-meta text-subtle">
                      откачено
                    </span>
                  ) : (
                    <>
                      <span className="text-ui-meta font-mono text-success">
                        +{edit.added}
                      </span>
                      {edit.removed > 0 && (
                        <span className="text-ui-meta text-diff-del font-mono">
                          −{edit.removed}
                        </span>
                      )}
                      {note && (
                        <span
                          className={cn(
                            "text-ui-meta",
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
                <IconButton
                  size="xs"
                  label="Открыть файл"
                  tooltipAlign="end"
                  className="[&_svg]:size-[13px]"
                >
                  <Icon name="arrow-up-right" size="md" />
                </IconButton>
                <IconButton
                  size="xs"
                  label={
                    isReverted ? "Вернуть изменения" : "Откатить изменения"
                  }
                  tooltipAlign="end"
                  onClick={() => onToggleRevert(edit)}
                  className="[&_svg]:size-[13px]"
                >
                  <Icon name="undo-2" size="md" />
                </IconButton>
              </div>
              {open && !isReverted && (
                <div className="border-line bg-surface text-ui-meta border-t pt-1 pb-1.5 font-mono leading-[1.6]">
                  {edit.lines.map((line, lineIndex) => (
                    <div
                      key={lineIndex}
                      className={cn(
                        "flex gap-1.5 pr-2.5 pl-2",
                        line.sign === "+"
                          ? "bg-success-tint text-diff-add"
                          : "bg-diff-del-tint text-diff-del"
                      )}
                    >
                      <span
                        aria-label={line.sign === "+" ? "добавлено" : "удалено"}
                        className={cn(
                          "w-2 shrink-0",
                          line.sign === "+"
                            ? "text-success"
                            : "text-diff-del"
                        )}
                      >
                        {line.sign === "+" ? "+" : "−"}
                      </span>
                      <span className="min-w-0 flex-1 break-words whitespace-pre-wrap">
                        {line.text}
                      </span>
                    </div>
                  ))}
                  {edit.hiddenLines !== undefined && (
                    <p className="text-subtle pt-0.5 pr-2.5 pl-[22px] font-sans">
                      ещё {formatCount(edit.hiddenLines, LINE_FORMS)}
                    </p>
                  )}
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
