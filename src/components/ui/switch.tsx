"use client";

import { Switch as SwitchPrimitive } from "@base-ui/react/switch";

import { cn } from "@/lib/utils";

/** Тумблер 28×16, как в меню: включённый — акцентный. */
function Switch({
  className,
  thumbClassName,
  ...props
}: SwitchPrimitive.Root.Props & { thumbClassName?: string }) {
  return (
    <SwitchPrimitive.Root
      data-slot="switch"
      className={cn(
        "inline-flex h-4 w-7 shrink-0 cursor-pointer items-center rounded-full bg-checkbox p-0.5 data-checked:bg-accent",
        className
      )}
      {...props}
    >
      <SwitchPrimitive.Thumb
        data-slot="switch-thumb"
        className={cn(
          "size-3 rounded-full bg-surface shadow-[0_1px_2px_rgb(0_0_0/0.2)] transition-transform data-checked:translate-x-3",
          thumbClassName
        )}
      />
    </SwitchPrimitive.Root>
  );
}

export { Switch };
