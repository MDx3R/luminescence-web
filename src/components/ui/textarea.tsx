import type { ComponentProps } from "react";

import { cn } from "@/lib/utils";

/** Многострочное поле в стиле Input: описание, инструкции. */
function Textarea({
  className,
  rows = 2,
  ...props
}: ComponentProps<"textarea">) {
  return (
    <textarea
      rows={rows}
      data-slot="textarea"
      className={cn(
        "min-h-[84px] w-full min-w-0 resize-y rounded-sm border border-line-control bg-surface px-[var(--space-3)] py-[var(--space-2)] text-ui text-ink outline-offset-[var(--focus-ring)] placeholder:text-faint hover:not-disabled:border-line-check focus-visible:outline focus-visible:outline-[length:var(--focus-ring)] focus-visible:outline-accent aria-invalid:border-danger disabled:cursor-default disabled:bg-fill disabled:text-faint disabled:opacity-70",
        className
      )}
      {...props}
    />
  );
}

export { Textarea };
