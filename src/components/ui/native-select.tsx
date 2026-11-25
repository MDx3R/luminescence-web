import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";

import { Icon } from "@/components/icon";
import { cn } from "@/lib/utils";

const selectVariants = cva(
  "border-input text-foreground w-full cursor-pointer appearance-none rounded-md border bg-surface outline-none focus-visible:border-accent focus-visible:outline-none",
  {
    variants: {
      size: {
        md: "text-body py-[7px] pr-8 pl-[9px]",
        /** Внутри строки списка: «после плана ▾». */
        sm: "text-meta py-0.5 pr-6 pl-[7px]",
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
          "text-subtle-foreground pointer-events-none absolute top-1/2 -translate-y-1/2",
          size === "sm" ? "right-1.5 size-3" : "right-2.5 size-3.5"
        )}
      />
    </div>
  );
}

export { NativeSelect };
