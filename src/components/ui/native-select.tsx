import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";

import { cn } from "@/lib/utils";

const selectVariants = cva(
  "w-full cursor-pointer rounded-sm border border-line-control bg-surface text-ink outline-offset-[var(--focus-ring)] hover:not-disabled:border-line-check focus-visible:outline focus-visible:outline-[length:var(--focus-ring)] focus-visible:outline-accent disabled:cursor-default disabled:bg-fill disabled:text-faint disabled:opacity-70",
  {
    variants: {
      size: {
        md: "h-[var(--row-h)] px-[var(--space-3)] text-ui",
        /** Внутри строки списка: «после плана ▾». */
        sm: "h-[var(--seg-h)] px-[var(--space-2)] text-ui-meta",
      },
    },
    defaultVariants: { size: "md" },
  }
);

/** Нативный select в стиле полей ввода: доступен с клавиатуры без обвязки. */
function NativeSelect({
  size,
  className,
  children,
  ...props
}: Omit<ComponentProps<"select">, "size"> &
  VariantProps<typeof selectVariants>) {
  return (
    <select
      data-slot="native-select"
      className={cn(selectVariants({ size }), className)}
      {...props}
    >
      {children}
    </select>
  );
}

export { NativeSelect };
