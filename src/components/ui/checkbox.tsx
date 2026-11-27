"use client";

import { Checkbox as CheckboxPrimitive } from "@base-ui/react/checkbox";

import { Icon } from "@/components/icon";
import { cn } from "@/lib/utils";

/**
 * Флажок выбора. Промежуточное состояние значит «уже входит через область
 * или тег»: галочка акцентом на светлой заливке, не свой выбор.
 */
function Checkbox({ className, ...props }: CheckboxPrimitive.Root.Props) {
  return (
    <CheckboxPrimitive.Root
      data-slot="checkbox"
      className={cn(
        "group/checkbox inline-flex size-[var(--icon-md)] shrink-0 cursor-pointer items-center justify-center rounded-[var(--radius-check)] border-[length:var(--check-border)] border-line-check bg-surface data-checked:border-accent data-checked:bg-accent data-disabled:cursor-not-allowed data-disabled:opacity-60 data-indeterminate:border-check-via-line data-indeterminate:bg-check-via",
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
          name="check"
          size="sm"
          className="hidden text-accent group-data-indeterminate/checkbox:block"
          aria-hidden
        />
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  );
}

export { Checkbox };
