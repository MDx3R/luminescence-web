import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";

import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex h-[var(--row-h)] shrink-0 cursor-pointer items-center justify-center rounded-sm border border-transparent px-[var(--space-3)] text-ui-row whitespace-nowrap text-ink hover:bg-hover disabled:cursor-not-allowed disabled:opacity-50",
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
