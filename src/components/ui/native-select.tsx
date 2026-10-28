import { cva, type VariantProps } from "class-variance-authority";
import { ChevronDown } from "lucide-react";
import type { ComponentProps } from "react";

import { cn } from "@/lib/utils";

const selectVariants = cva(
  "w-full cursor-pointer appearance-none rounded-md border border-input bg-surface text-foreground outline-none focus-visible:border-accent focus-visible:outline-none",
  {
    variants: {
      size: {
        md: "py-[7px] pr-8 pl-[9px] text-body",
        /** Внутри строки списка: «после плана ▾». */
        sm: "py-0.5 pr-6 pl-[7px] text-meta",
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
      <ChevronDown
        aria-hidden
        className={cn(
          "pointer-events-none absolute top-1/2 -translate-y-1/2 text-subtle-foreground",
          size === "sm" ? "right-1.5 size-3" : "right-2.5 size-3.5"
        )}
      />
    </div>
  );
}

export { NativeSelect };
