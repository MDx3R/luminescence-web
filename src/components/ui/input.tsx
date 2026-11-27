import type { ComponentProps } from "react";

import { cn } from "@/lib/utils";

function Input({
  className,
  type = "text",
  ...props
}: ComponentProps<"input">) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        "h-[var(--row-h)] w-full min-w-0 rounded-sm border border-line-control bg-surface px-[var(--space-3)] text-ui text-ink outline-none placeholder:text-faint",
        className
      )}
      {...props}
    />
  );
}

export { Input };
