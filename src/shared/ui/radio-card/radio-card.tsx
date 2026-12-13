"use client";

import { Radio } from "@base-ui/react/radio";
import { RadioGroup } from "@base-ui/react/radio-group";
import type { ReactNode } from "react";

import { cn } from "@/shared/lib/utils";

type RadioCardGroupProps<Value extends string> = {
  label: string;
  value: Value;
  onValueChange: (value: Value) => void;
  className?: string;
  children: ReactNode;
};

/** Группа карточек-вариантов: выбирается ровно одна. */
function RadioCardGroup<Value extends string>({
  label,
  value,
  onValueChange,
  className,
  children,
}: RadioCardGroupProps<Value>) {
  return (
    <RadioGroup<Value>
      aria-label={label}
      value={value}
      onValueChange={onValueChange}
      className={cn("grid grid-cols-2 gap-[var(--space-2)]", className)}
    >
      {children}
    </RadioGroup>
  );
}

type RadioCardProps<Value extends string> = {
  value: Value;
  dashed?: boolean;
  className?: string;
  children: ReactNode;
};

/** Вариант с кружком слева; dashed — «начать с нуля». */
function RadioCard<Value extends string>({
  value,
  dashed = false,
  className,
  children,
}: RadioCardProps<Value>) {
  return (
    <Radio.Root
      value={value}
      className={cn(
        "group/radio-card flex min-w-0 cursor-pointer items-start gap-[var(--space-2)] rounded-lg border border-line bg-surface px-[var(--space-3)] py-[var(--space-2)] text-left data-checked:border-accent data-checked:bg-accent-tint",
        dashed && "border-dashed",
        className
      )}
    >
      <span
        aria-hidden
        className="mt-[var(--space-0-5)] size-[var(--icon-md)] shrink-0 rounded-pill bg-surface shadow-[inset_0_0_0_var(--check-border)_var(--line-control)] group-data-checked/radio-card:shadow-[inset_0_0_0_var(--space-1)_var(--ink)]"
      />
      {children}
    </Radio.Root>
  );
}

export {
  RadioCard,
  RadioCardGroup,
  type RadioCardGroupProps,
  type RadioCardProps,
};
