"use client";

import { Checkbox as CheckboxPrimitive } from "@base-ui/react/checkbox";
import type { ReactNode } from "react";

import { cn } from "@/shared/lib/utils";
import { Icon } from "@/shared/ui/icon";

type CheckboxProps = CheckboxPrimitive.Root.Props & {
  /** Необязательная подпись справа от флажка (оформляет строку `.checkbox`). */
  label?: ReactNode;
};

/**
 * Флажок выбора. Промежуточное состояние значит «уже входит через область
 * или тег»: минус акцентом на светлой заливке, не свой выбор.
 */
function Checkbox({ className, label, disabled, ...props }: CheckboxProps) {
  const control = (
    <CheckboxPrimitive.Root
      data-slot="checkbox"
      disabled={disabled}
      className={cn(
        "group/checkbox inline-flex size-[var(--icon-md)] shrink-0 cursor-pointer items-center justify-center rounded-[var(--radius-check)] border-[length:var(--check-border)] border-line-check bg-surface align-top outline-offset-[var(--focus-ring)] group-hover/checkbox-row:not-data-checked:not-data-indeterminate:not-data-disabled:border-muted group-active/checkbox-row:not-data-checked:not-data-indeterminate:not-data-disabled:border-ink group-active/checkbox-row:not-data-checked:not-data-indeterminate:not-data-disabled:bg-hover hover:not-data-checked:not-data-indeterminate:not-data-disabled:border-muted focus-visible:outline focus-visible:outline-[length:var(--focus-ring)] focus-visible:outline-accent active:not-data-checked:not-data-indeterminate:not-data-disabled:border-ink active:not-data-checked:not-data-indeterminate:not-data-disabled:bg-hover data-checked:border-accent data-checked:bg-accent data-checked:group-hover/checkbox-row:not-data-disabled:border-accent-ink data-checked:group-hover/checkbox-row:not-data-disabled:bg-accent-ink data-checked:group-active/checkbox-row:not-data-disabled:border-accent-ink data-checked:group-active/checkbox-row:not-data-disabled:bg-accent-ink data-checked:group-active/checkbox-row:not-data-disabled:opacity-90 data-checked:hover:not-data-disabled:border-accent-ink data-checked:hover:not-data-disabled:bg-accent-ink data-checked:active:not-data-disabled:border-accent-ink data-checked:active:not-data-disabled:bg-accent-ink data-checked:active:not-data-disabled:opacity-90 data-disabled:cursor-default data-disabled:opacity-45 data-indeterminate:border-check-via-line data-indeterminate:bg-check-via data-indeterminate:group-hover/checkbox-row:not-data-disabled:border-accent data-indeterminate:hover:not-data-disabled:border-accent",
        className
      )}
      {...props}
    >
      <CheckboxPrimitive.Indicator className="flex items-center justify-center">
        <Icon
          name="check"
          size="sm"
          className="hidden text-surface group-data-checked/checkbox:block group-data-indeterminate/checkbox:hidden"
          aria-hidden
        />
        <Icon
          name="minus"
          size="sm"
          className="hidden text-accent group-data-indeterminate/checkbox:block"
          aria-hidden
        />
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  );

  if (label === undefined) {
    return control;
  }

  return (
    <label
      className={cn(
        "group/checkbox-row inline-flex h-[var(--row-h)] items-center gap-[var(--space-2)] text-ui-row text-ink",
        disabled ? "cursor-default" : "cursor-pointer"
      )}
    >
      {control}
      {label}
    </label>
  );
}

export { Checkbox, type CheckboxProps };
