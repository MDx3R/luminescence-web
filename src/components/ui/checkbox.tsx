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
        "group/checkbox inline-flex size-[var(--icon-md)] shrink-0 cursor-pointer items-center justify-center rounded-[var(--radius-check)] border-[length:var(--check-border)] border-line-check bg-surface align-top outline-offset-[var(--focus-ring)] hover:not-data-checked:not-data-indeterminate:not-data-disabled:border-muted focus-visible:outline focus-visible:outline-[length:var(--focus-ring)] focus-visible:outline-accent active:not-data-checked:not-data-indeterminate:not-data-disabled:border-ink active:not-data-checked:not-data-indeterminate:not-data-disabled:bg-hover data-checked:border-accent data-checked:bg-accent data-checked:hover:not-data-disabled:border-accent-ink data-checked:hover:not-data-disabled:bg-accent-ink data-checked:active:not-data-disabled:border-accent-ink data-checked:active:not-data-disabled:bg-accent-ink data-checked:active:not-data-disabled:opacity-90 data-disabled:cursor-default data-disabled:opacity-45 data-indeterminate:border-check-via-line data-indeterminate:bg-check-via",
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
