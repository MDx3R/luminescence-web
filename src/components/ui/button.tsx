import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";

import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-[7px] whitespace-nowrap transition-colors disabled:cursor-not-allowed disabled:opacity-50",
  {
    variants: {
      variant: {
        /** Главное действие карточки: «Выполнить», «Одобрить». */
        primary: "bg-foreground text-background hover:bg-foreground/85",
        outline:
          "border border-input bg-surface text-foreground hover:bg-hover",
        ghost: "text-muted-foreground hover:bg-hover hover:text-foreground",
      },
      size: {
        sm: "h-[26px] px-2.5 text-label",
        md: "px-3 py-[5px] text-ui",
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
