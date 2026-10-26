"use client";

import { Toggle } from "@base-ui/react/toggle";
import { ToggleGroup } from "@base-ui/react/toggle-group";

import { cn } from "@/lib/utils";

type SegmentedControlProps<Value extends string> = {
  label: string;
  /** С описанием вариант становится двухстрочным: название и пояснение. */
  options: readonly { value: Value; label: string; description?: string }[];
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
          className={cn(
            "cursor-pointer truncate rounded-[5px] text-muted-foreground data-pressed:bg-surface data-pressed:text-foreground data-pressed:shadow-node",
            option.description
              ? "flex flex-col items-start px-2.5 py-1.5 text-left text-foreground"
              : "p-1 text-meta"
          )}
        >
          {option.description ? (
            <>
              <span className="text-ui font-medium">{option.label}</span>
              <span className="text-caption text-subtle-foreground">
                {option.description}
              </span>
            </>
          ) : (
            option.label
          )}
        </Toggle>
      ))}
    </ToggleGroup>
  );
}

export { SegmentedControl };
