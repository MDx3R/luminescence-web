"use client";

import { cn } from "@/lib/utils";

type TabOption<Value extends string> = {
  value: Value;
  label: string;
};

/** Сегмент профиля: период статистики и оплата в окне тарифов. */
export function ProfileTabs<Value extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: Value;
  options: readonly TabOption<Value>[];
  onChange: (value: Value) => void;
}) {
  return (
    <div
      role="tablist"
      aria-label={label}
      className="flex gap-0.5 rounded-lg bg-separator p-0.5"
    >
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            role="tab"
            aria-selected={selected}
            className={cn(
              "h-seg-h min-w-0 flex-1 cursor-pointer rounded-md px-2 text-ui-meta text-muted-foreground",
              selected && "bg-surface text-ink"
            )}
            onClick={() => onChange(option.value)}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
