"use client";

import { Icon } from "@/components/icon";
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
          className="border-border border-b px-3.5 py-3"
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
              <span className="text-subtle-foreground truncate text-ui-meta">
                {worker.task}
              </span>
            </span>
            <Spinner label="Работает" className="size-3.5 text-accent" />
          </div>
        </div>
      )}
      {edits && (
        <div className="border-border flex items-center gap-2 border-b px-3.5 py-3">
          <button
            type="button"
            aria-expanded={false}
            aria-label={`Правки, ${edits.label}`}
            className="flex min-w-0 flex-1 items-center gap-2 border-0 bg-transparent p-0 text-left text-ui text-ink"
          >
            <Icon
              name="chevron-right"
              size="sm"
              className="text-subtle-foreground"
              aria-hidden
            />
            <span
              aria-hidden
              className="bg-warning size-1.5 shrink-0 rounded-full"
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
