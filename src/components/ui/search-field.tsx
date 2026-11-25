import type { ComponentProps } from "react";

import { Icon } from "@/components/icon";
import { cn } from "@/lib/utils";

type SearchFieldProps = Omit<ComponentProps<"input">, "type"> & {
  /** Доступное имя поля, если подписи рядом нет. */
  label: string;
};

function SearchField({ label, className, ...props }: SearchFieldProps) {
  return (
    <label
      className={cn(
        "border-border-strong text-subtle-foreground flex items-center gap-1.5 rounded-md border bg-surface px-2 py-1.5 focus-within:border-accent",
        className
      )}
    >
      <Icon name="search" size="md" className="shrink-0" aria-hidden />
      <span className="sr-only">{label}</span>
      <input
        type="search"
        className="text-foreground placeholder:text-subtle-foreground min-w-0 flex-1 bg-transparent text-ui outline-none focus-visible:outline-none"
        {...props}
      />
    </label>
  );
}

export { SearchField };
