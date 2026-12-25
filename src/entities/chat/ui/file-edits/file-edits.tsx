"use client";

import type {
  FileEditDecision,
  FileEditLine,
} from "@/entities/chat/model/types";
import { cn } from "@/shared/lib/utils";
import { Button } from "@/shared/ui/button";
import { Icon } from "@/shared/ui/icon";
import { IconButton } from "@/shared/ui/icon-button";

export interface FileEditsRowItem {
  path: string;
  add?: number;
  del?: number;
  state?: FileEditDecision;
  open?: boolean;
  lines?: readonly FileEditLine[];
  onToggle?: () => void;
  onOpen?: () => void;
  onAccept?: () => void;
  onReject?: () => void;
  onRevert?: () => void;
}

export interface FileEditsProps {
  variant?: "pending" | "inline";
  title: string;
  status?: "wait" | "applied";
  statusLabel?: string;
  add?: number;
  del?: number;
  lines?: readonly FileEditLine[];
  files?: readonly FileEditsRowItem[];
  onAcceptAll?: () => void;
  onRejectAll?: () => void;
  onAccept?: () => void;
  onReject?: () => void;
  onGo?: () => void;
  onRevert?: () => void;
  className?: string;
}

function FileEditDiff({
  lines,
  standalone,
}: {
  lines: readonly FileEditLine[];
  standalone: boolean;
}) {
  return (
    <div
      className={cn(
        "overflow-hidden rounded-md bg-bg py-[var(--space-1-5)] font-mono text-[length:var(--text-xs)] leading-[var(--leading-relaxed)]",
        standalone
          ? "mx-[var(--space-3)] my-[var(--space-2)]"
          : "mx-[var(--space-1-5)] mt-0 mb-[var(--space-2)]"
      )}
    >
      {lines.map((line, index) => (
        <div
          key={`${line.type}-${index}`}
          className={cn(
            "flex gap-[var(--space-1-5)] pr-[var(--space-2-5)] pl-[var(--space-2)]",
            line.type === "del" && "bg-diff-del-tint text-diff-del",
            line.type === "add" && "bg-success-tint text-diff-add",
            line.type === "ctx" && "text-muted"
          )}
        >
          <span className="flex-[0_0_var(--space-2)] select-none">
            {line.type === "add" ? "+" : line.type === "del" ? "−" : " "}
          </span>
          <span className="min-w-0 flex-1 break-words whitespace-pre-wrap">
            {line.text}
          </span>
        </div>
      ))}
    </div>
  );
}

/** Карточка правок файла или списка файлов папки в ленте чата. */
export function FileEdits({
  variant = "pending",
  title,
  status,
  statusLabel,
  add = 0,
  del = 0,
  lines,
  files,
  onAcceptAll,
  onRejectAll,
  onAccept,
  onReject,
  onGo,
  onRevert,
  className,
}: FileEditsProps) {
  const hasHeadActions = Boolean(
    onRejectAll || onAcceptAll || onGo || onRevert
  );

  return (
    <div
      className={cn(
        "box-border w-full overflow-hidden rounded-lg border border-line bg-surface",
        className
      )}
    >
      <div className="box-content flex min-h-[var(--row-h)] items-center gap-[var(--space-2)] border-b border-fill px-[var(--space-3)] py-[var(--space-1-5)] text-[length:var(--text-sm)] leading-[var(--leading-ui)] font-medium text-ink">
        {status === "wait" ? (
          <span
            aria-hidden="true"
            className="size-[var(--space-1-5)] flex-none rounded-pill bg-wait"
          />
        ) : (
          <span className="inline-flex flex-none text-muted">
            <Icon name="file-text" size="md" />
          </span>
        )}
        <span className="min-w-0 flex-1 truncate">{title}</span>
        {statusLabel ? (
          <span className="flex-none text-[length:var(--text-xs)] leading-[var(--leading-snug)] text-subtle tabular-nums">
            {statusLabel}
          </span>
        ) : null}
        {add > 0 ? (
          <span className="flex-none text-[length:var(--text-xs)] leading-[var(--leading-snug)] text-success tabular-nums">
            {`+${add}`}
          </span>
        ) : null}
        {del > 0 ? (
          <span className="flex-none text-[length:var(--text-xs)] leading-[var(--leading-snug)] text-danger tabular-nums">
            {`−${del}`}
          </span>
        ) : null}
        {hasHeadActions ? (
          <span className="ml-auto inline-flex flex-none items-center gap-[var(--space-1-5)]">
            {onGo ? (
              <Button variant="ghost" size="sm" onClick={onGo}>
                Перейти
              </Button>
            ) : null}
            {onRevert ? (
              <Button variant="outline" size="sm" onClick={onRevert}>
                <Icon name="refresh-cw" size="12" />
                Вернуть
              </Button>
            ) : null}
            {onRejectAll ? (
              <Button variant="ghost" size="sm" pill onClick={onRejectAll}>
                Отклонить все
              </Button>
            ) : null}
            {onAcceptAll ? (
              <Button variant="primary" size="sm" pill onClick={onAcceptAll}>
                Принять все
              </Button>
            ) : null}
          </span>
        ) : null}
      </div>

      {lines ? (
        <FileEditDiff lines={lines} standalone={variant === "inline"} />
      ) : null}

      {files && files.length > 0 ? (
        <div>
          {files.map((file, idx) => (
            <div
              key={file.path}
              className={cn(
                "px-[var(--space-0-5)]",
                idx > 0 && "border-t border-fill"
              )}
            >
              <div className="box-border flex min-h-0 w-full cursor-default items-center gap-[var(--space-2)] rounded-sm py-[var(--space-0-5)] pr-[var(--space-1)] pl-0 text-[length:var(--text-sm)] leading-[var(--leading-ui)] text-subtle">
                {file.onToggle ? (
                  <button
                    type="button"
                    aria-expanded={Boolean(file.open)}
                    onClick={file.onToggle}
                    className="flex min-w-0 flex-1 cursor-pointer items-center gap-[var(--space-1-5)] rounded-sm border-0 bg-transparent p-[var(--space-1-5)] text-left font-[inherit] text-ink"
                  >
                    <span
                      aria-hidden="true"
                      className={cn(
                        "inline-flex flex-none text-muted",
                        file.open && "rotate-90"
                      )}
                    >
                      <Icon name="chevron-right" size="sm" />
                    </span>
                    <span
                      className={cn(
                        "min-w-0 flex-1 truncate font-mono text-[length:var(--text-xs)] leading-[var(--leading-snug)] text-ink",
                        file.state === "reverted" && "text-subtle line-through"
                      )}
                    >
                      {file.path}
                    </span>
                  </button>
                ) : (
                  <span
                    className={cn(
                      "min-w-0 flex-1 truncate font-mono text-[length:var(--text-xs)] leading-[var(--leading-snug)] text-ink",
                      file.state === "reverted" && "text-subtle line-through"
                    )}
                  >
                    {file.path}
                  </span>
                )}

                {(file.add ?? 0) > 0 || (file.del ?? 0) > 0 ? (
                  <span className="inline-flex flex-none items-center gap-[var(--space-1-5)]">
                    {(file.add ?? 0) > 0 ? (
                      <span className="flex-none text-[length:var(--text-xs)] leading-[var(--leading-snug)] text-success tabular-nums">
                        {`+${file.add}`}
                      </span>
                    ) : null}
                    {(file.del ?? 0) > 0 ? (
                      <span className="flex-none text-[length:var(--text-xs)] leading-[var(--leading-snug)] text-danger tabular-nums">
                        {`−${file.del}`}
                      </span>
                    ) : null}
                  </span>
                ) : null}

                {file.state === "applied" ? (
                  <span className="inline-flex h-[var(--space-5)] flex-none items-center gap-[var(--space-1)] rounded-pill bg-success-tint px-[var(--space-2)] text-[length:var(--text-xs)] leading-[var(--leading-snug)] font-medium text-success">
                    Принято
                  </span>
                ) : null}

                {file.onOpen ||
                file.onAccept ||
                file.onReject ||
                file.onRevert ? (
                  <span className="inline-flex flex-none items-center gap-0">
                    {file.onOpen ? (
                      <IconButton
                        size="sm"
                        label="Открыть файл"
                        tooltip={false}
                        onClick={file.onOpen}
                        className="size-[var(--status)]"
                      >
                        <Icon name="arrow-up-right" size="sm" />
                      </IconButton>
                    ) : null}
                    {file.onAccept ? (
                      <IconButton
                        size="sm"
                        label="Принять"
                        tooltip={false}
                        onClick={file.onAccept}
                        className="size-[var(--status)]"
                      >
                        <Icon name="check" size="sm" />
                      </IconButton>
                    ) : null}
                    {file.onReject ? (
                      <IconButton
                        size="sm"
                        label="Отклонить"
                        tooltip={false}
                        onClick={file.onReject}
                        className="size-[var(--status)]"
                      >
                        <Icon name="close" size="sm" />
                      </IconButton>
                    ) : null}
                    {file.onRevert ? (
                      <IconButton
                        size="sm"
                        label="Вернуть"
                        tooltip={false}
                        onClick={file.onRevert}
                        className="size-[var(--status)]"
                      >
                        <Icon name="refresh-cw" size="sm" />
                      </IconButton>
                    ) : null}
                  </span>
                ) : null}
              </div>

              {file.open && file.lines ? (
                <FileEditDiff lines={file.lines} standalone={false} />
              ) : null}
            </div>
          ))}
        </div>
      ) : null}

      {onReject || onAccept ? (
        <div className="flex items-center justify-end gap-[var(--space-1-5)] px-[var(--space-3)] pt-0 pb-[var(--space-2-5)]">
          {onReject ? (
            <Button variant="ghost" size="sm" onClick={onReject}>
              Отклонить
            </Button>
          ) : null}
          {onAccept ? (
            <Button variant="primary" size="sm" onClick={onAccept}>
              Принять
            </Button>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
