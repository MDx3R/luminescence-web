import type { ComponentProps } from "react";

import { cn } from "@/lib/utils";

type KbdProps = ComponentProps<"kbd"> & {
  /** Светлый вариант внутри тёмного тултипа. */
  tone?: "default" | "on-ink";
};

/** Подсказка клавиши в палитре, меню и тултипах. */
function Kbd({ tone = "default", className, ...props }: KbdProps) {
  return (
    <kbd
      className={cn(
        "inline-flex items-center rounded-full border-0 font-sans font-medium whitespace-nowrap",
        tone === "on-ink"
          ? "h-[var(--icon-md)] bg-[rgb(250_249_245/0.14)] px-[var(--space-1-5)] text-[10.5px] leading-none text-on-ink"
          : "h-[var(--status)] bg-hover px-[var(--space-2)] text-ui-meta leading-none text-muted",
        className
      )}
      {...props}
    />
  );
}

export { Kbd };
