"use client";

import { ChevronRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import { EntityAvatar } from "@/components/ui/entity-avatar";
import { Spinner } from "@/components/ui/spinner";
import type { ComposerEdits, ComposerWorker } from "@/features/chats/model";

/** Полосы над текстом поля: кто работает и сколько файлов с правками. */
export function ComposerBanner({
  worker,
  edits,
}: {
  worker: ComposerWorker | null;
  edits: ComposerEdits | null;
}) {
  if (!worker && !edits) return null;

  return (
    <>
      {worker && (
        <div
          role="status"
          aria-label="Сейчас работают"
          className="border-b border-border px-3.5 py-3"
        >
          <div className="flex items-center gap-2">
            <EntityAvatar
              size="2xs"
              initial={worker.initial}
              color="var(--color-warning-foreground)"
              tint="var(--color-warning-soft)"
            />
            <span className="flex min-w-0 flex-1 items-baseline gap-2">
              <span className="text-ui font-medium whitespace-nowrap">
                {worker.name}
              </span>
              <span className="truncate text-ui-meta text-subtle-foreground">
                {worker.task}
              </span>
            </span>
            <Spinner label="Работает" className="size-3.5 text-accent" />
          </div>
        </div>
      )}
      {edits && (
        <div className="flex items-center gap-2 border-b border-border px-3.5 py-3">
          <button
            type="button"
            aria-expanded={false}
            aria-label={`Правки, ${edits.label}`}
            className="flex min-w-0 flex-1 items-center gap-2 border-0 bg-transparent p-0 text-left text-ui text-ink"
          >
            <ChevronRight
              aria-hidden
              className="size-3 shrink-0 stroke-[2.6] text-subtle-foreground"
            />
            <span
              aria-hidden
              className="size-1.5 shrink-0 rounded-full bg-warning"
            />
            <span>{edits.label}</span>
          </button>
          <Button variant="ghost" size="sm">
            Отклонить все
          </Button>
          <Button variant="primary" size="sm">
            Принять все
          </Button>
        </div>
      )}
    </>
  );
}
