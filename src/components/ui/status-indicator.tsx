import { Icon } from "@/components/icon";
import { RingSpinner } from "@/components/ui/ring-spinner";
import { cn } from "@/lib/utils";

export type StatusIndicatorKind = "waiting" | "error" | "running" | "unread";

const disc =
  "inline-flex size-[var(--status)] shrink-0 items-center justify-center rounded-full";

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

  const glyph = (() => {
    switch (kind) {
      case "waiting":
        return (
          <Icon
            name="circle-question-mark"
            size="md"
            className="text-wait-ink"
          />
        );
      case "error":
        return <Icon name="circle-alert" size="md" className="text-danger" />;
      case "unread":
        return <Icon name="sparkles" size="md" className="text-info" />;
    }
  })();

  const tint =
    kind === "waiting"
      ? "bg-wait-tint"
      : kind === "error"
        ? "bg-danger-tint"
        : "bg-info-tint";

  return (
    <span role="img" aria-label={label} className={cn(disc, tint, className)}>
      {glyph}
    </span>
  );
}

export { StatusIndicator };
