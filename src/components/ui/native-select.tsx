import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";

import { Icon } from "@/components/icon";
import { cn } from "@/lib/utils";

const selectVariants = cva(
  "w-full cursor-pointer appearance-none rounded-sm border border-line-control bg-surface text-ink outline-none",
  {
    variants: {
      size: {
        md: "h-[var(--row-h)] pr-[var(--space-8)] pl-[var(--space-3)] text-ui",
        /** Внутри строки списка: «после плана ▾». */
        sm: "h-[var(--seg-h)] pr-[var(--space-6)] pl-[var(--space-2)] text-ui-meta",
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
    <div className="relative">
      <select
        data-slot="native-select"
        className={cn(selectVariants({ size }), className)}
        {...props}
      >
        {children}
      </select>
      <Icon
        name="chevron-down"
        size="md"
        aria-hidden
        className={cn(
          "pointer-events-none absolute top-1/2 -translate-y-1/2 text-subtle",
          size === "sm" ? "right-[var(--space-1-5)]" : "right-[var(--space-2)]"
        )}
      />
    </div>
  );
}

export { NativeSelect };
