"use client";

import { Radio as RadioPrimitive } from "@base-ui/react/radio";
import { RadioGroup as RadioGroupPrimitive } from "@base-ui/react/radio-group";
import type { ReactNode } from "react";

import { cn } from "@/shared/lib/utils";

type RadioGroupProps<Value extends string> = RadioGroupPrimitive.Props<Value>;

/** Группа радиокнопок: выбирается ровно один вариант. */
function RadioGroup<Value extends string>({
  className,
  ...props
}: RadioGroupProps<Value>) {
  return (
    <RadioGroupPrimitive
      data-slot="radio-group"
      className={cn("grid gap-[var(--space-2)]", className)}
      {...props}
    />
  );
}

type RadioProps = RadioPrimitive.Root.Props & {
  /** Необязательная подпись справа от кружка (оформляет строку `.radio`). */
  label?: ReactNode;
};

/** Радиокнопка: кружок выбора с поддержкой состояний наведения, нажатия и фокуса. */
function Radio({ className, label, disabled, ...props }: RadioProps) {
  const control = (
    <RadioPrimitive.Root
      data-slot="radio"
      disabled={disabled}
      className={cn(
        "inline-block size-[var(--icon-md)] shrink-0 cursor-pointer rounded-pill border-[length:var(--check-border)] border-line-control bg-surface align-top outline-offset-[var(--focus-ring)] group-hover/radio-row:not-data-checked:not-data-disabled:border-muted group-active/radio-row:not-data-checked:not-data-disabled:border-ink group-active/radio-row:not-data-checked:not-data-disabled:bg-hover hover:not-data-checked:not-data-disabled:border-muted focus-visible:outline focus-visible:outline-[length:var(--focus-ring)] focus-visible:outline-accent active:not-data-checked:not-data-disabled:border-ink active:not-data-checked:not-data-disabled:bg-hover data-checked:border-[length:var(--radio-border)] data-checked:border-ink data-checked:group-hover/radio-row:not-data-disabled:border-ink-body data-checked:group-active/radio-row:not-data-disabled:border-ink-body data-checked:group-active/radio-row:not-data-disabled:opacity-90 data-checked:hover:not-data-disabled:border-ink-body data-checked:active:not-data-disabled:border-ink-body data-checked:active:not-data-disabled:opacity-90 data-disabled:cursor-default data-disabled:opacity-45",
        className
      )}
      {...props}
    />
  );

  if (label === undefined) {
    return control;
  }

  return (
    <label
      className={cn(
        "group/radio-row inline-flex h-[var(--row-h)] items-center gap-[var(--space-2)] text-ui-row text-ink",
        disabled ? "cursor-default" : "cursor-pointer"
      )}
    >
      {control}
      {label}
    </label>
  );
}

export { Radio, RadioGroup, type RadioGroupProps, type RadioProps };
