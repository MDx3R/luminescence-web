import { ChevronDown } from "lucide-react";
import type { ComponentProps } from "react";

import { cn } from "@/lib/utils";

/** Нативный select в стиле полей ввода: доступен с клавиатуры без обвязки. */
function NativeSelect({
  className,
  children,
  ...props
}: ComponentProps<"select">) {
  return (
    <div className="relative">
      <select
        data-slot="native-select"
        className={cn(
          "w-full cursor-pointer appearance-none rounded-md border border-input bg-surface py-[7px] pr-8 pl-[9px] text-body text-foreground outline-none focus-visible:border-accent focus-visible:outline-none",
          className
        )}
        {...props}
      >
        {children}
      </select>
      <ChevronDown
        aria-hidden
        className="pointer-events-none absolute top-1/2 right-2.5 size-3.5 -translate-y-1/2 text-subtle-foreground"
      />
    </div>
  );
}

export { NativeSelect };
