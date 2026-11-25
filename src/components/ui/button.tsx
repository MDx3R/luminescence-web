import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";

import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-md whitespace-nowrap transition-colors disabled:cursor-not-allowed disabled:opacity-50",
  {
    variants: {
      variant: {
        /** Главное действие карточки: «Выполнить», «Одобрить». */
        primary: "bg-ink text-on-ink hover:bg-ink/85",
        outline:
          "border border-line-strong bg-surface text-ink hover:bg-hover",
        ghost: "text-muted hover:bg-hover hover:text-ink",
      },
      size: {
        sm: "h-[var(--seg-h)] px-2.5 text-ui-meta",
        md: "h-[var(--row-h)] px-3 text-ui-row",
      },
    },
    defaultVariants: { variant: "outline", size: "md" },
  }
);

/** Кнопка с текстом: действия в карточках ленты и окнах. */
function Button({
  variant,
  size,
  className,
  type = "button",
  ...props
}: ComponentProps<"button"> & VariantProps<typeof buttonVariants>) {
  return (
    <button
      type={type}
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    />
  );
}

export { Button, buttonVariants };
