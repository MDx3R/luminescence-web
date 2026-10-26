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
        "w-full min-w-0 rounded-md border border-input bg-surface px-[9px] py-[7px] text-body text-foreground outline-none placeholder:text-subtle-foreground focus-visible:border-accent focus-visible:outline-none",
        className
      )}
      {...props}
    />
  );
}

export { Input };
