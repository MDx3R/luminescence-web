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
        "w-full min-w-0 resize-none rounded-md border border-input bg-surface px-[9px] py-[7px] text-body leading-normal text-foreground outline-none placeholder:text-subtle-foreground focus-visible:border-accent focus-visible:outline-none",
        className
      )}
      {...props}
    />
  );
}

export { Textarea };
