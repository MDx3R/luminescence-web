import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";

import { cn } from "@/shared/lib/utils";

const railVariants = cva(
  "flex w-[var(--rail-w)] shrink-0 flex-col items-center gap-[var(--space-1)] bg-rail",
  {
    variants: {
      variant: {
        bar: "border-r border-line py-[var(--space-2-5)] max-md:h-[var(--rail-w)] max-md:w-full max-md:flex-row max-md:justify-around max-md:border-t max-md:border-r-0 max-md:px-[var(--space-2)] max-md:py-0",
        card: "rounded-md py-[var(--space-2)]",
      },
    },
    defaultVariants: { variant: "bar" },
  }
);

type RailProps = ComponentProps<"nav"> & VariantProps<typeof railVariants>;

/** Тонкая левая рельса навигации. */
function Rail({ variant, className, ref, ...props }: RailProps) {
  return (
    <nav
      ref={ref}
      className={cn(railVariants({ variant }), className)}
      {...props}
    />
  );
}

/** Индикатор события на кнопке раздела в рельсе. */
function RailDot({ className, ...props }: ComponentProps<"span">) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "absolute top-[var(--space-1)] right-[var(--space-1)] size-[var(--space-1-5)] rounded-pill bg-wait shadow-[0_0_0_var(--focus-ring)_var(--rail)]",
        className
      )}
      {...props}
    />
  );
}

export { Rail, RailDot, railVariants, type RailProps };
