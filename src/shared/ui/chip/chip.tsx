import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentPropsWithoutRef, ReactNode } from "react";

import { cn } from "@/shared/lib/utils";
import { Icon } from "@/shared/ui/icon";
import { Tile } from "@/shared/ui/tile";

const chipVariants = cva(
  "flex items-center rounded-pill font-medium whitespace-nowrap",
  {
    variants: {
      variant: {
        /** Область поиска в композиторе или палитре. */
        scope:
          "h-[var(--tile-24)] gap-[var(--space-1-5)] bg-fill px-[var(--space-2)] text-[length:var(--text-sm)] text-ink",
        /** Упоминание агента или источника. */
        mention:
          "h-[var(--tile-24)] gap-[var(--space-1-5)] bg-accent-tint px-[var(--space-2)] text-[length:var(--text-sm)] text-accent-ink",
        /** Тег в библиотеке и фильтрах. */
        tag: "h-[var(--tile-24)] gap-[var(--space-1-5)] bg-tag-tint px-[var(--space-2)] text-[length:var(--text-sm)] text-tag",
        /** Метка тарифа в профиле. */
        plan: "h-[var(--status)] bg-fill px-[var(--space-2)] text-[length:var(--text-xs)] leading-none text-muted",
      },
      paid: {
        true: "",
        false: "",
      },
    },
    compoundVariants: [
      {
        variant: "plan",
        paid: true,
        className: "bg-accent-tint text-accent-ink",
      },
    ],
    defaultVariants: { variant: "scope", paid: false },
  }
);

export type ChipVariant = NonNullable<
  VariantProps<typeof chipVariants>["variant"]
>;

export interface ChipProps extends ComponentPropsWithoutRef<"span"> {
  variant?: ChipVariant;
  /** Платный тариф для варианта plan. */
  paid?: boolean;
  /** Ведущий слот (обычно Tile size="xs"). */
  leading?: ReactNode;
  /** Обработчик кнопки сброса. */
  onClose?: () => void;
  /** Доступная подпись кнопки сброса. */
  closeLabel?: string;
  /** Устаревший проп: буквенная метка области, до Wave 4D. */
  badge?: string;
  /** Устаревший проп: подпись кнопки сброса, до Wave 4D. */
  dismissLabel?: string;
  /** Устаревший проп: обработчик сброса, до Wave 4D. */
  onDismiss?: () => void;
  children?: ReactNode;
}

/** Компактная пилюля области поиска, упоминания, тега или тарифа. */
export function Chip({
  variant = "scope",
  paid = false,
  leading,
  onClose,
  closeLabel,
  badge,
  dismissLabel,
  onDismiss,
  className,
  children,
  ...props
}: ChipProps) {
  const isPlan = variant === "plan";
  const resolvedLeading =
    leading ??
    (badge ? (
      <Tile size="xs" tone="success">
        {badge}
      </Tile>
    ) : null);
  const resolvedOnClose = onClose ?? onDismiss;
  const resolvedCloseLabel = closeLabel ?? dismissLabel ?? "Удалить";
  const showClose = !isPlan && Boolean(resolvedOnClose || dismissLabel);

  return (
    <span
      data-slot="chip"
      className={cn(
        chipVariants({ variant, paid }),
        !isPlan && resolvedLeading && "pl-[var(--space-1)]",
        showClose && "pr-[var(--space-1)]",
        className
      )}
      {...props}
    >
      {!isPlan ? resolvedLeading : null}
      {children}
      {showClose ? (
        <button
          type="button"
          aria-label={resolvedCloseLabel}
          onClick={resolvedOnClose}
          className="inline-flex size-[var(--tile-18)] cursor-pointer items-center justify-center rounded-pill border-0 bg-transparent p-0 text-subtle"
        >
          <Icon name="close" size="xs" />
        </button>
      ) : null}
    </span>
  );
}

export { chipVariants };
