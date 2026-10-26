import { Search } from "lucide-react";
import type { ComponentProps } from "react";

import { cn } from "@/lib/utils";

type SearchFieldProps = Omit<ComponentProps<"input">, "type"> & {
  /** Доступное имя поля, если подписи рядом нет. */
  label: string;
};

function SearchField({ label, className, ...props }: SearchFieldProps) {
  return (
    <label
      className={cn(
        "flex items-center gap-1.5 rounded-md border border-border-strong bg-surface px-2 py-1.5 text-subtle-foreground focus-within:border-accent",
        className
      )}
    >
      <Search aria-hidden className="size-3.5 shrink-0" />
      <span className="sr-only">{label}</span>
      <input
        type="search"
        className="min-w-0 flex-1 bg-transparent text-ui text-foreground outline-none placeholder:text-subtle-foreground focus-visible:outline-none"
        {...props}
      />
    </label>
  );
}

export { SearchField };
