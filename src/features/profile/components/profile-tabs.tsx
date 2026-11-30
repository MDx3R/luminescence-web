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
  className,
}: {
  label: string;
  value: Value;
  options: readonly TabOption<Value>[];
  onChange: (value: Value) => void;
  className?: string;
}) {
  return (
    <div
      role="tablist"
      aria-label={label}
      className={cn(
        "flex gap-0.5 rounded-md bg-fill p-0.5",
        className
      )}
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
              "h-[26px] min-w-0 flex-1 cursor-pointer rounded-sm px-2 text-ui-meta font-normal whitespace-nowrap text-muted",
              selected && "bg-surface font-medium text-ink shadow-hairline"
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
