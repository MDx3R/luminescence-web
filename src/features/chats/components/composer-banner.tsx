"use client";

import { Icon } from "@/components/icon";
import type { ComposerEdits, ComposerWorker } from "@/features/chats/model";
import { cn } from "@/lib/utils";

export type BannerWorkerItem = ComposerWorker & {
  tone?: "accent" | "amber" | "info" | "danger" | "wait";
  status?: "working" | "wait" | "done" | "error";
};

export type BannerEditFile = {
  path: string;
  added: number;
  removed: number;
};

const TONE_CLASS = {
  accent: "bg-accent-tint text-accent",
  amber: "bg-amber-tint text-amber",
  info: "bg-info-tint text-info",
  danger: "bg-danger-tint text-danger",
  wait: "bg-wait-tint text-wait-ink",
} as const;

function WorkerMark({
  status = "working",
}: {
  status?: BannerWorkerItem["status"];
}) {
  if (status === "done") {
    return (
      <span
        role="img"
        aria-label="Готово"
        className="ml-auto inline-flex size-5 shrink-0 items-center justify-center text-success"
      >
        <Icon name="check" size="md" />
      </span>
    );
  }
  if (status === "wait") {
    return (
      <span
        role="img"
        aria-label="Ждёт вас"
        className="ml-auto inline-flex size-5 shrink-0 items-center justify-center"
      >
        <svg viewBox="0 0 30 30" className="size-5" aria-hidden="true">
          <circle cx="15" cy="15" r="13" fill="var(--wait-tint)" />
          <path
            d="M9 9.2a3 3 0 1 1 4.4 2.6c-.8.5-1.4 1-1.4 2M12 17.4v.5"
            transform="translate(3 3)"
            fill="none"
            stroke="var(--wait-ink)"
            strokeWidth="var(--stroke-16)"
            strokeLinecap="round"
          />
        </svg>
      </span>
    );
  }
  if (status === "error") {
    return (
      <span
        role="img"
        aria-label="Ошибка"
        className="ml-auto inline-flex size-5 shrink-0 items-center justify-center"
      >
        <svg viewBox="0 0 30 30" className="size-5" aria-hidden="true">
          <circle cx="15" cy="15" r="13" fill="var(--danger-tint)" />
          <path
            d="M12 7.5v6.2M12 17.2v.6"
            transform="translate(3 3)"
            fill="none"
            stroke="var(--danger)"
            strokeWidth="var(--stroke-16)"
            strokeLinecap="round"
          />
        </svg>
      </span>
    );
  }
  return (
    <span
      role="img"
      aria-label="Работает"
      className="ml-auto inline-flex size-5 shrink-0 items-center justify-center"
    >
      <span className="size-3.5 rounded-pill border-2 border-line-control border-t-accent" />
    </span>
  );
}

/** Полосы над текстом поля: кто работает и сколько файлов с правками. */
export function ComposerBanner({
  worker,
  workers,
  workersSummary,
  edits,
}: {
  worker: ComposerWorker | null;
  workers?: BannerWorkerItem[];
  workersSummary?: {
    label: string;
    faces: { initial: string; tone?: BannerWorkerItem["tone"] }[];
    open?: boolean;
  };
  edits:
    | (ComposerEdits & {
        open?: boolean;
        files?: BannerEditFile[];
      })
    | null;
}) {
  const list: BannerWorkerItem[] = workers ?? (worker ? [worker] : []);
  if (list.length === 0 && !workersSummary && !edits) return null;

  return (
    <>
      {(list.length > 0 || workersSummary) && (
        <div
          role="status"
          aria-label="Сейчас работают"
          className="border-b border-line pb-[var(--space-3)]"
        >
          {workersSummary && (
            <div className="flex min-w-0 items-center gap-[var(--space-2)] px-[var(--space-4)] pt-[var(--space-3)]">
              <button
                type="button"
                aria-expanded={Boolean(workersSummary.open)}
                className="flex min-w-0 flex-1 items-center gap-[var(--space-2)] rounded-[var(--radius-sm)] border-0 bg-transparent p-0 text-left text-[14px] leading-[1.4] text-ink"
              >
                <span className="inline-flex size-[var(--icon-lg)] shrink-0 items-center justify-center">
                  <Icon
                    name="chevron-right"
                    size="sm"
                    className={cn(
                      "text-subtle",
                      workersSummary.open && "rotate-90"
                    )}
                  />
                </span>
                <span aria-hidden className="inline-flex shrink-0">
                  {workersSummary.faces.map((face, i) => (
                    <span
                      key={i}
                      className={cn(
                        "relative inline-flex size-[var(--icon-lg)] shrink-0 items-center justify-center rounded-[var(--radius-sm)] text-[10.5px] font-semibold shadow-[0_0_0_2px_var(--surface)]",
                        TONE_CLASS[face.tone ?? "accent"],
                        i === 0 ? "z-[3]" : i === 1 ? "z-[2] -ml-1.5" : "-ml-1.5"
                      )}
                    >
                      {face.initial}
                    </span>
                  ))}
                </span>
                <span>{workersSummary.label}</span>
              </button>
              {!workersSummary.open && <WorkerMark status="working" />}
            </div>
          )}
          {(!workersSummary || workersSummary.open) && (
            <div
              className={cn(
                workersSummary &&
                  "max-h-[calc(4*(var(--space-3)+20px))] overflow-auto p-0"
              )}
            >
              {list.map((w, i) => (
                <div
                  key={i}
                  className={cn(
                    "flex min-w-0 items-center gap-[var(--space-2)] px-[var(--space-4)] pt-[var(--space-3)]",
                    workersSummary &&
                      "pr-[calc(var(--space-4)-var(--space-1-5))]"
                  )}
                >
                  <span
                    aria-hidden
                    className={cn(
                      "inline-flex size-[var(--icon-lg)] shrink-0 items-center justify-center rounded-[var(--radius-sm)] text-[10.5px] font-semibold",
                      TONE_CLASS[w.tone ?? "accent"]
                    )}
                  >
                    {w.initial}
                  </span>
                  <span className="flex min-w-0 flex-1 items-baseline gap-[var(--space-2)]">
                    <span className="text-[14px] leading-[1.4] font-medium whitespace-nowrap">
                      {w.name}
                    </span>
                    <span className="min-w-0 truncate text-[12px] leading-[1.35] text-subtle">
                      {w.task}
                    </span>
                  </span>
                  <WorkerMark status={w.status} />
                </div>
              ))}
            </div>
          )}
        </div>
      )}
      {edits && (
        <div className="border-b border-line pb-[var(--space-3)]">
          <div className="flex min-w-0 items-center gap-[var(--space-2)] px-[var(--space-4)] pt-[var(--space-3)]">
            <button
              type="button"
              aria-expanded={Boolean(edits.open)}
              className="flex min-w-0 flex-1 items-center gap-[var(--space-2)] rounded-[var(--radius-sm)] border-0 bg-transparent p-0 text-left text-[14px] leading-[1.4] text-ink"
            >
              <span className="inline-flex size-[var(--icon-md)] shrink-0 items-center justify-center">
                <Icon
                  name="chevron-right"
                  size="sm"
                  className={cn("text-subtle", edits.open && "rotate-90")}
                />
              </span>
              <span
                aria-hidden
                className="size-1.5 shrink-0 rounded-full bg-wait"
              />
              <span>{edits.label}</span>
            </button>
            <button
              type="button"
              className="h-[var(--seg-h)] cursor-pointer rounded-pill border-0 bg-transparent px-[var(--space-2)] text-[12px] leading-[1.35] whitespace-nowrap text-muted"
            >
              Отклонить все
            </button>
            <button
              type="button"
              className="h-[var(--seg-h)] cursor-pointer rounded-pill border-0 bg-ink px-[10px] text-[12px] leading-[1.35] font-medium whitespace-nowrap text-on-ink"
            >
              Принять все
            </button>
          </div>
          {edits.open && edits.files && (
            <div className="p-0">
              {edits.files.map((file) => (
                <button
                  key={file.path}
                  type="button"
                  className="flex w-full min-w-0 cursor-pointer items-center gap-[var(--space-2)] rounded-[var(--radius-sm)] border-0 bg-transparent px-[var(--space-4)] pt-[var(--space-3)] text-left text-ink"
                >
                  <Icon
                    name="document"
                    size="md"
                    className="shrink-0 text-muted"
                  />
                  <span className="min-w-0 flex-1 truncate text-[14px] leading-[1.4]">
                    {file.path}
                  </span>
                  <span className="text-[12px] leading-[1.35] whitespace-nowrap tabular-nums">
                    <span className="text-success">+{file.added}</span>{" "}
                    <span className="text-danger">−{file.removed}</span>
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </>
  );
}
