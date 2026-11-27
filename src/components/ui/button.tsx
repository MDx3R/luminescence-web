import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";

import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "ui-text-button shrink-0 cursor-pointer whitespace-nowrap outline-offset-2 hover:bg-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-50",
  {
    variants: {
      variant: {
        /** Заливка: одно главное действие. */
        primary: "bg-ink text-on-ink hover:bg-ink",
        /** Контур: второе действие. */
        outline: "border-line-strong bg-surface",
        /** Тихая: отмена и второстепенное. */
        ghost: "bg-transparent",
        /** Опасная: удаление, без заливки. */
        danger: "bg-transparent text-danger hover:bg-transparent",
      },
      size: {
        sm: "h-[var(--seg-h)] px-[var(--space-2)] text-ui-meta",
        md: "",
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
