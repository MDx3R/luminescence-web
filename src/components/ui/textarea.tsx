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
        "w-full min-w-0 resize-none rounded-sm border border-line-control bg-surface px-[var(--space-3)] py-[var(--space-2)] text-ui text-ink outline-none placeholder:text-faint",
        className
      )}
      {...props}
    />
  );
}

export { Textarea };
