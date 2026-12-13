import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";

import { cn } from "@/shared/lib/utils";

const kbdVariants = cva(
  "box-border flex items-center rounded-pill border-0 font-sans leading-none font-medium whitespace-nowrap",
  {
    variants: {
      tone: {
        default:
          "h-[var(--status)] bg-hover px-[var(--space-2)] text-[length:var(--text-xs)] text-muted",
        /** Светлый вариант внутри тёмного тултипа. */
        "on-ink":
          "h-[var(--icon-md)] bg-tooltip-kbd-bg px-[var(--space-1-5)] text-[length:var(--text-2xs)] text-on-ink",
      },
    },
    defaultVariants: { tone: "default" },
  }
);

export type KbdProps = ComponentProps<"kbd"> & VariantProps<typeof kbdVariants>;

/** Подсказка клавиши в палитре, меню и тултипах. */
export function Kbd({ tone = "default", className, ...props }: KbdProps) {
  return <kbd className={cn(kbdVariants({ tone }), className)} {...props} />;
}

export { kbdVariants };
