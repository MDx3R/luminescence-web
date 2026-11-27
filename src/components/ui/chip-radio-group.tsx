"use client";

import { Radio } from "@base-ui/react/radio";
import { RadioGroup } from "@base-ui/react/radio-group";

import { cn } from "@/lib/utils";

type ChipOption<Value extends string> = { value: Value; label: string };

/** Выбор одного из чипов: категория пресета. Выбранный чип тёмный. */
function ChipRadioGroup<Value extends string>({
  label,
  options,
  value,
  onValueChange,
  className,
}: {
  label: string;
  options: readonly ChipOption<Value>[];
  value: Value;
  onValueChange: (value: Value) => void;
  className?: string;
}) {
  return (
    <RadioGroup<Value>
      aria-label={label}
      value={value}
      onValueChange={onValueChange}
      className={cn("flex flex-wrap gap-1", className)}
    >
      {options.map((option) => (
        <Radio.Root
          key={option.value}
          value={option.value}
          className="cursor-pointer rounded-full border border-line-strong bg-surface px-[var(--space-2)] py-[var(--space-0-5)] text-ui-meta text-ink hover:bg-hover data-checked:border-ink data-checked:bg-ink data-checked:text-on-ink"
        >
          {option.label}
        </Radio.Root>
      ))}
    </RadioGroup>
  );
}

export { ChipRadioGroup };
