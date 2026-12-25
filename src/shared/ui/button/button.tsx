import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";

import { cn } from "@/shared/lib/utils";

const buttonVariants = cva(
  "inline-flex h-[var(--row-h)] shrink-0 cursor-pointer items-center justify-center gap-[var(--space-1-5)] rounded-sm border border-transparent bg-transparent px-[var(--space-3)] align-top text-ui-row whitespace-nowrap text-ink outline-offset-[var(--focus-ring)] transition-[background-color,border-color,color,opacity] duration-[var(--duration-fast)] ease-[var(--ease-standard)] focus-visible:outline focus-visible:outline-[length:var(--focus-ring)] focus-visible:outline-accent disabled:cursor-default disabled:opacity-40",
  {
    variants: {
      variant: {
        /** Заливка: одно главное действие. */
        primary:
          "bg-ink text-on-ink hover:not-disabled:bg-ink-body active:not-disabled:bg-ink-body active:not-disabled:opacity-90",
        /** Контур: второе действие. */
        outline:
          "border-line-strong bg-surface hover:not-disabled:bg-hover active:not-disabled:bg-selected",
        /** Тихая: отмена и второстепенное. */
        ghost:
          "bg-transparent text-ink hover:not-disabled:bg-hover active:not-disabled:bg-selected",
        /** Опасная: удаление, без заливки. */
        danger:
          "bg-transparent text-danger hover:not-disabled:bg-danger-tint active:not-disabled:bg-danger-tint active:not-disabled:opacity-85",
        /** Опасная с заливкой: необратимое подтверждение. */
        "danger-fill":
          "bg-danger font-medium text-on-ink hover:not-disabled:bg-danger hover:not-disabled:opacity-92 active:not-disabled:bg-danger active:not-disabled:opacity-85",
      },
      size: {
        sm: "h-[var(--seg-h)] gap-[var(--space-1)] rounded-pill px-[var(--space-2-5)] text-ui-meta",
        md: "",
      },
      pill: {
        true: "h-[var(--seg-h)] gap-[var(--space-1)] rounded-pill px-[var(--space-2-5)] text-ui-meta",
        false: "",
      },
    },
    defaultVariants: { variant: "outline", size: "md", pill: false },
  }
);

type ButtonProps = ComponentProps<"button"> &
  VariantProps<typeof buttonVariants>;

/** Кнопка с текстом: действия в карточках ленты, панелях и окнах. */
function Button({
  variant,
  size,
  pill,
  className,
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={cn(buttonVariants({ variant, size, pill }), className)}
      {...props}
    />
  );
}

export { Button, buttonVariants, type ButtonProps };
