import type { ComponentProps } from "react";

import { cn } from "@/shared/lib/utils";
import { Icon } from "@/shared/ui/icon";

export type SearchFieldProps = Omit<ComponentProps<"input">, "type"> & {
  /** Доступное имя поля, если подписи рядом нет. */
  label: string;
};

/** Поле поиска со значком лупы и скрытой подписью. */
export function SearchField({ label, className, ...props }: SearchFieldProps) {
  return (
    <label
      className={cn(
        "flex items-center gap-[var(--space-1-5)] rounded-md border border-line-strong bg-surface px-[var(--space-2)] py-[var(--space-1-5)] text-subtle focus-within:border-accent",
        className
      )}
    >
      <Icon name="search" size="md" className="shrink-0" aria-hidden />
      <span className="sr-only">{label}</span>
      <input
        type="search"
        className="min-w-0 flex-1 bg-transparent text-ui text-ink outline-none placeholder:text-subtle focus-visible:outline-none"
        {...props}
      />
    </label>
  );
}
