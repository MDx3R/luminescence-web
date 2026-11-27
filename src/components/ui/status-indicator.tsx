import { Icon } from "@/components/icon";
import { RingSpinner } from "@/components/ui/ring-spinner";
import { cn } from "@/lib/utils";

export type StatusIndicatorKind =
  "waiting" | "error" | "running" | "unread" | "paused" | "done";

const disc =
  "inline-flex size-[var(--status)] shrink-0 items-center justify-center rounded-full";

const stroke = "var(--stroke-16)";

/** Знак статуса строки: круг `--status` или спиннер 14px для «работает». */
function StatusIndicator({
  kind,
  label,
  className,
}: {
  kind: StatusIndicatorKind;
  label: string;
  className?: string;
}) {
  if (kind === "running") {
    return (
      <RingSpinner label={label} className={cn("size-[14px]", className)} />
    );
  }

  if (kind === "done") {
    return (
      <Icon
        name="check"
        size="md"
        label={label}
        className={cn("inline align-baseline text-success", className)}
      />
    );
  }

  const mark = (() => {
    switch (kind) {
      case "waiting":
        return (
          <svg viewBox="0 0 30 30" className="size-full" aria-hidden>
            <circle cx="15" cy="15" r="13" fill="var(--wait-tint)" />
            <path
              d="M9 9.2a3 3 0 1 1 4.4 2.6c-.8.5-1.4 1-1.4 2M12 17.4v.5"
              transform="translate(3 3)"
              fill="none"
              stroke="var(--wait-ink)"
              strokeWidth={stroke}
              strokeLinecap="round"
            />
          </svg>
        );
      case "error":
        return (
          <svg viewBox="0 0 30 30" className="size-full" aria-hidden>
            <circle cx="15" cy="15" r="13" fill="var(--danger-tint)" />
            <path
              d="M12 7.5v6.2M12 17.2v.6"
              transform="translate(3 3)"
              fill="none"
              stroke="var(--danger)"
              strokeWidth={stroke}
              strokeLinecap="round"
            />
          </svg>
        );
      case "unread":
        return (
          <svg viewBox="0 0 30 30" className="size-full" aria-hidden>
            <circle cx="15" cy="15" r="13" fill="var(--info-tint)" />
            <g
              transform="translate(3 3)"
              fill="none"
              stroke="var(--info)"
              strokeWidth={stroke}
              strokeLinecap="round"
            >
              <path d="M12 6v2.6M12 15.4v2.6M6 12h2.6M15.4 12h2.6" />
              <path d="m7.2 7.2 1.8 1.8M15 15l1.8 1.8M16.8 7.2l-1.8 1.8M9 15l-1.8 1.8" />
            </g>
          </svg>
        );
      case "paused":
        return (
          <svg viewBox="0 0 30 30" className="size-full" aria-hidden>
            <circle cx="15" cy="15" r="13" fill="var(--fill)" />
            <path
              d="M9 6v12M15 6v12"
              transform="translate(3 3)"
              fill="none"
              stroke="var(--subtle)"
              strokeWidth={stroke}
              strokeLinecap="round"
            />
          </svg>
        );
    }
  })();

  return (
    <span role="img" aria-label={label} className={cn(disc, className)}>
      {mark}
    </span>
  );
}

export { StatusIndicator };
