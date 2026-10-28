"use client";

import { Radio } from "@base-ui/react/radio";
import { RadioGroup } from "@base-ui/react/radio-group";
import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

/** Группа карточек-вариантов: выбирается ровно одна. */
function RadioCardGroup<Value extends string>({
  label,
  value,
  onValueChange,
  className,
  children,
}: {
  label: string;
  value: Value;
  onValueChange: (value: Value) => void;
  className?: string;
  children: ReactNode;
}) {
  return (
    <RadioGroup<Value>
      aria-label={label}
      value={value}
      onValueChange={onValueChange}
      className={cn("grid grid-cols-2 gap-2", className)}
    >
      {children}
    </RadioGroup>
  );
}

/** Вариант с кружком слева; dashed — «начать с нуля». */
function RadioCard<Value extends string>({
  value,
  dashed = false,
  className,
  children,
}: {
  value: Value;
  dashed?: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <Radio.Root
      value={value}
      className={cn(
        "group/radio-card flex min-w-0 cursor-pointer items-start gap-[9px] rounded-card border border-border bg-surface px-3 py-2.5 text-left data-checked:border-accent data-checked:bg-accent-surface",
        dashed && "border-dashed",
        className
      )}
    >
      <span
        aria-hidden
        className="mt-0.5 size-[15px] shrink-0 rounded-full bg-surface shadow-[inset_0_0_0_1.5px_var(--color-checkbox)] group-data-checked/radio-card:shadow-[inset_0_0_0_4px_var(--color-accent)]"
      />
      {children}
    </Radio.Root>
  );
}

export { RadioCard, RadioCardGroup };
