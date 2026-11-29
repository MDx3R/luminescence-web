import { cva, type VariantProps } from "class-variance-authority";
import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

const chipVariants = cva(
  "inline-flex items-center rounded-pill text-table-title whitespace-nowrap",
  {
    variants: {
      variant: {
        /** Область поиска в композиторе: с буквенным знаком и кнопкой сброса. */
        scope:
          "h-[26px] gap-[var(--space-1-5)] bg-fill px-[var(--space-1)] text-ink",
        /** Упоминание агента или источника в тексте и композиторе. */
        mention:
          "h-[24px] bg-accent-tint px-[var(--space-2)] text-accent-ink",
      },
    },
    defaultVariants: { variant: "mention" },
  }
);

type ChipProps = VariantProps<typeof chipVariants> & {
  /** Буквенная метка области (например, первая буква названия папки). */
  badge?: string;
  /** Подпись кнопки сброса для варианта scope. */
  dismissLabel?: string;
  onDismiss?: () => void;
  className?: string;
  children: ReactNode;
};

/** Компактная пилюля области поиска или упоминания. */
function Chip({
  variant,
  badge,
  dismissLabel,
  onDismiss,
  className,
  children,
}: ChipProps) {
  return (
    <span data-slot="chip" className={cn(chipVariants({ variant }), className)}>
      {badge ? (
        <span className="inline-flex size-[18px] items-center justify-center rounded-pill bg-success-tint text-[10px] font-semibold text-success">
          {badge}
        </span>
      ) : null}
      {children}
      {dismissLabel ? (
        <button
          type="button"
          aria-label={dismissLabel}
          onClick={onDismiss}
          className="inline-flex size-[18px] cursor-pointer items-center justify-center rounded-pill border-0 bg-transparent p-0 text-subtle"
        >
          <svg
            className="inline-block shrink-0"
            width={10}
            height={10}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="var(--stroke-10)"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M18 6 6 18" />
            <path d="m6 6 12 12" />
          </svg>
        </button>
      ) : null}
    </span>
  );
}

export { Chip, chipVariants };
