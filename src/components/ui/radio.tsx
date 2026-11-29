"use client";

import { Radio as RadioPrimitive } from "@base-ui/react/radio";
import { RadioGroup as RadioGroupPrimitive } from "@base-ui/react/radio-group";

import { cn } from "@/lib/utils";

/** Группа радиокнопок: выбирается ровно один вариант. */
function RadioGroup<Value extends string>({
  className,
  ...props
}: RadioGroupPrimitive.Props<Value>) {
  return (
    <RadioGroupPrimitive
      data-slot="radio-group"
      className={cn("grid gap-[var(--space-2)]", className)}
      {...props}
    />
  );
}

/** Радиокнопка: кружок выбора с поддержкой состояний наведения, нажатия и фокуса. */
function Radio({ className, ...props }: RadioPrimitive.Root.Props) {
  return (
    <RadioPrimitive.Root
      data-slot="radio"
      className={cn(
        "inline-block size-[var(--icon-md)] shrink-0 cursor-pointer rounded-full border-[length:var(--check-border)] border-line-control bg-surface align-top outline-offset-[var(--focus-ring)] hover:not-data-checked:not-data-disabled:border-muted focus-visible:outline focus-visible:outline-[length:var(--focus-ring)] focus-visible:outline-accent active:not-data-checked:not-data-disabled:border-ink active:not-data-checked:not-data-disabled:bg-hover data-checked:border-[5px] data-checked:border-ink data-checked:hover:not-data-disabled:border-ink-body data-disabled:cursor-default data-disabled:opacity-45",
        className
      )}
      {...props}
    />
  );
}

export { Radio, RadioGroup };
