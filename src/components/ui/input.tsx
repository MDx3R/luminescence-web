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
        "h-[var(--row-h)] w-full min-w-0 rounded-sm border border-line-control bg-surface px-[var(--space-3)] text-ui text-ink outline-offset-[var(--focus-ring)] placeholder:text-faint hover:not-disabled:border-line-check focus-visible:outline focus-visible:outline-[length:var(--focus-ring)] focus-visible:outline-accent aria-invalid:border-danger disabled:cursor-default disabled:bg-fill disabled:text-faint disabled:opacity-70",
        className
      )}
      {...props}
    />
  );
}

export { Input };
