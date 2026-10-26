"use client";

import { Checkbox as CheckboxPrimitive } from "@base-ui/react/checkbox";
import { Check } from "lucide-react";

import { cn } from "@/lib/utils";

/**
 * Флажок 14px. Промежуточное состояние значит «включено через другой пункт»:
 * например, документ попал в выбор через область знаний.
 */
function Checkbox({ className, ...props }: CheckboxPrimitive.Root.Props) {
  return (
    <CheckboxPrimitive.Root
      data-slot="checkbox"
      className={cn(
        "group/checkbox inline-flex size-3.5 shrink-0 cursor-pointer items-center justify-center rounded-[3px] border-[1.5px] border-checkbox bg-surface data-checked:border-accent data-checked:bg-accent data-disabled:cursor-not-allowed data-disabled:opacity-60 data-indeterminate:border-accent-border data-indeterminate:bg-accent-soft",
        className
      )}
      {...props}
    >
      <CheckboxPrimitive.Indicator className="flex items-center justify-center">
        <Check
          aria-hidden
          className="hidden size-2.5 text-surface group-data-checked/checkbox:block"
          strokeWidth={3.5}
        />
        <span
          aria-hidden
          className="hidden h-0.5 w-1.5 rounded-full bg-accent group-data-indeterminate/checkbox:block"
        />
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  );
}

export { Checkbox };
