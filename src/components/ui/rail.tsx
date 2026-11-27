import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";

import { cn } from "@/lib/utils";

const railVariants = cva(
  "flex w-[var(--rail-w)] shrink-0 flex-col items-center gap-[var(--space-1)] bg-rail",
  {
    variants: {
      variant: {
        bar: "border-r border-line py-2.5",
        card: "rounded-md py-[var(--space-2)]",
      },
    },
    defaultVariants: { variant: "bar" },
  }
);

type RailProps = ComponentProps<"nav"> & VariantProps<typeof railVariants>;

/** Тонкая левая рельса навигации. */
function Rail({ variant, className, ...props }: RailProps) {
  return (
    <nav className={cn(railVariants({ variant }), className)} {...props} />
  );
}

export { Rail, railVariants };
