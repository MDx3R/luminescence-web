import { cva } from "class-variance-authority";
import type { ReactNode } from "react";

import { cn } from "@/shared/lib/utils";
import { Icon } from "@/shared/ui/icon";
import { RingSpinner } from "@/shared/ui/ring-spinner";

export type StatusIndicatorStatus =
  | "new"
  | "unread"
  | "waiting"
  | "working"
  | "done"
  | "error"
  | "paused"
  | "time"
  | "dot-wait"
  | "dot-unread"
  | "dot-accent"
  | "dot-wait-ring";

/** Устаревший набор значений для совместимости со старыми экранами до Wave 4D. */
export type StatusIndicatorKind =
  "waiting" | "error" | "running" | "unread" | "paused" | "done";

const dotVariants = cva("block size-[var(--dot-size)] shrink-0 rounded-pill", {
  variants: {
    variant: {
      "dot-wait": "bg-wait",
      "dot-unread": "bg-info",
      "dot-accent": "bg-accent",
      "dot-wait-ring": "bg-wait shadow-[0_0_0_var(--focus-ring)_var(--rail)]",
    },
  },
});

const STATUS_BOX =
  "flex size-[var(--status)] shrink-0 items-center justify-center";

const STROKE = "var(--stroke-16)";

export interface StatusIndicatorProps {
  status?: StatusIndicatorStatus;
  /** Устаревший проп: маппится на status (running → working, unread → new). */
  kind?: StatusIndicatorKind;
  label?: string;
  time?: ReactNode;
  decorative?: boolean;
  /** Оборачивает спиннер working в контейнер `--status` (20×20). */
  wrapped?: boolean;
  className?: string;
  children?: ReactNode;
}

function resolveStatus(
  status?: StatusIndicatorStatus,
  kind?: StatusIndicatorKind
): StatusIndicatorStatus {
  if (status) return status;
  if (kind === "running") return "working";
  if (kind) return kind;
  return "new";
}

/** Знак статуса строки: точка, круг `--status`, спиннер 14px, галочка или время. */
export function StatusIndicator({
  status,
  kind,
  label,
  time,
  decorative = false,
  wrapped = false,
  className,
  children,
}: StatusIndicatorProps) {
  const resolved = resolveStatus(status, kind);

  if (
    resolved === "dot-wait" ||
    resolved === "dot-unread" ||
    resolved === "dot-accent" ||
    resolved === "dot-wait-ring"
  ) {
    return (
      <span
        aria-hidden={decorative ? true : undefined}
        aria-label={decorative ? undefined : label}
        role={!decorative && label ? "status" : undefined}
        className={cn(dotVariants({ variant: resolved }), className)}
      />
    );
  }

  if (resolved === "time") {
    return (
      <span
        className={cn(
          "block text-[length:var(--text-xs)] leading-none text-faint tabular-nums",
          className
        )}
      >
        {time !== undefined ? time : children}
      </span>
    );
  }

  if (resolved === "working") {
    const spinner = (
      <RingSpinner
        label={decorative ? undefined : (label ?? "Работает")}
        className={wrapped ? undefined : className}
      />
    );
    if (wrapped) {
      return <span className={cn(STATUS_BOX, className)}>{spinner}</span>;
    }
    return spinner;
  }

  if (resolved === "done") {
    return (
      <Icon
        name="check"
        size="md"
        label={decorative ? undefined : (label ?? "Готово")}
        aria-hidden={decorative ? true : undefined}
        className={cn(
          "block size-[var(--icon-md)] shrink-0 text-success",
          className
        )}
      />
    );
  }

  if (resolved === "new" || resolved === "unread") {
    return (
      <span
        role={decorative ? undefined : "status"}
        aria-label={decorative ? undefined : (label ?? "Новое")}
        aria-hidden={decorative ? true : undefined}
        className={cn(STATUS_BOX, className)}
      >
        <span
          aria-hidden="true"
          className={dotVariants({ variant: "dot-unread" })}
        />
      </span>
    );
  }

  const defaultLabel =
    resolved === "waiting"
      ? "Ждёт вас"
      : resolved === "error"
        ? "Ошибка"
        : "Пауза";

  return (
    <svg
      viewBox="0 0 30 30"
      aria-label={decorative ? undefined : (label ?? defaultLabel)}
      aria-hidden={decorative ? true : undefined}
      className={cn("block size-[var(--status)] shrink-0", className)}
    >
      {resolved === "waiting" && (
        <>
          <circle cx="15" cy="15" r="13" fill="var(--wait-tint)" />
          <path
            d="M9 9.2a3 3 0 1 1 4.4 2.6c-.8.5-1.4 1-1.4 2M12 17.4v.5"
            transform="translate(3 3)"
            fill="none"
            stroke="var(--wait-ink)"
            strokeWidth={STROKE}
            strokeLinecap="round"
          />
        </>
      )}
      {resolved === "error" && (
        <>
          <circle cx="15" cy="15" r="13" fill="var(--danger-tint)" />
          <path
            d="M12 7.5v6.2M12 17.2v.6"
            transform="translate(3 3)"
            fill="none"
            stroke="var(--danger)"
            strokeWidth={STROKE}
            strokeLinecap="round"
          />
        </>
      )}
      {resolved === "paused" && (
        <>
          <circle cx="15" cy="15" r="13" fill="var(--fill)" />
          <path
            d="M9 6v12M15 6v12"
            transform="translate(3 3)"
            fill="none"
            stroke="var(--muted)"
            strokeWidth={STROKE}
            strokeLinecap="round"
          />
        </>
      )}
    </svg>
  );
}
