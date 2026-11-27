"use client";

import { Switch as SwitchPrimitive } from "@base-ui/react/switch";

import { cn } from "@/lib/utils";

/** Дорожка параметра: выключена fill, включена accent. Бегунок — icon-md. */
function Switch({
  className,
  thumbClassName,
  ...props
}: SwitchPrimitive.Root.Props & { thumbClassName?: string }) {
  return (
    <SwitchPrimitive.Root
      data-slot="switch"
      className={cn(
        "group inline-flex h-[var(--status)] w-[var(--row-h)] shrink-0 cursor-pointer items-center rounded-full bg-fill p-[var(--space-0-5)] hover:bg-line-control active:bg-scroll data-checked:bg-accent data-checked:hover:bg-accent data-checked:active:bg-accent data-disabled:cursor-not-allowed data-disabled:opacity-40",
        className
      )}
      {...props}
    >
      <SwitchPrimitive.Thumb
        data-slot="switch-thumb"
        className={cn(
          "size-[var(--icon-md)] rounded-full bg-surface shadow-hairline transition-transform group-data-checked:translate-x-[var(--icon-md)]",
          thumbClassName
        )}
      />
    </SwitchPrimitive.Root>
  );
}

export { Switch };
