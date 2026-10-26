"use client";

import { Toggle } from "@base-ui/react/toggle";
import { ToggleGroup } from "@base-ui/react/toggle-group";

import { cn } from "@/lib/utils";

type SegmentedControlProps<Value extends string> = {
  label: string;
  options: readonly { value: Value; label: string }[];
  value: Value;
  onValueChange: (value: Value) => void;
  className?: string;
};

/** Переключатель из двух-трёх равных вариантов; один выбран всегда. */
function SegmentedControl<Value extends string>({
  label,
  options,
  value,
  onValueChange,
  className,
}: SegmentedControlProps<Value>) {
  return (
    <ToggleGroup<Value>
      aria-label={label}
      value={[value]}
      onValueChange={([next]) => {
        // Повторный клик снимает выбор в ToggleGroup; здесь вариант остаётся.
        if (next !== undefined) onValueChange(next);
      }}
      className={cn(
        "grid auto-cols-fr grid-flow-col gap-0.5 rounded-md bg-separator p-0.5",
        className
      )}
    >
      {options.map((option) => (
        <Toggle<Value>
          key={option.value}
          value={option.value}
          className="cursor-pointer truncate rounded-[5px] p-1 text-meta text-muted-foreground data-pressed:bg-surface data-pressed:text-foreground data-pressed:shadow-[0_1px_2px_rgb(0_0_0/0.08)]"
        >
          {option.label}
        </Toggle>
      ))}
    </ToggleGroup>
  );
}

export { SegmentedControl };
