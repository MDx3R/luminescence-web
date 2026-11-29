import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";

import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "ui-text-button shrink-0 cursor-pointer whitespace-nowrap outline-offset-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent disabled:cursor-default disabled:opacity-40",
  {
    variants: {
      variant: {
        /** Заливка: одно главное действие. */
        primary: "bg-ink text-on-ink hover:bg-ink active:bg-ink-body",
        /** Контур: второе действие. */
        outline:
          "border-line-strong bg-surface hover:bg-hover active:bg-selected",
        /** Тихая: отмена и второстепенное. */
        ghost: "bg-transparent hover:bg-hover active:bg-selected",
        /** Опасная: удаление, без заливки. */
        danger:
          "bg-transparent text-danger hover:bg-danger-tint active:bg-danger-tint active:opacity-85",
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
