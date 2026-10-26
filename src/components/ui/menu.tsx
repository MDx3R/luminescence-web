"use client";

import { Menu as MenuPrimitive } from "@base-ui/react/menu";
import { Check } from "lucide-react";

import { cn } from "@/lib/utils";

function Menu(props: MenuPrimitive.Root.Props) {
  return <MenuPrimitive.Root {...props} />;
}

function MenuTrigger(props: MenuPrimitive.Trigger.Props) {
  return <MenuPrimitive.Trigger data-slot="menu-trigger" {...props} />;
}

type MenuContentProps = MenuPrimitive.Popup.Props &
  Pick<
    MenuPrimitive.Positioner.Props,
    "anchor" | "side" | "align" | "sideOffset"
  >;

function MenuContent({
  className,
  anchor,
  side = "top",
  align = "end",
  sideOffset = 8,
  ...props
}: MenuContentProps) {
  return (
    <MenuPrimitive.Portal>
      <MenuPrimitive.Positioner
        anchor={anchor}
        side={side}
        align={align}
        sideOffset={sideOffset}
        className="z-40"
      >
        <MenuPrimitive.Popup
          data-slot="menu-content"
          className={cn(
            "flex flex-col rounded-card border border-border-strong bg-surface p-1.5 shadow-popover outline-none",
            className
          )}
          {...props}
        />
      </MenuPrimitive.Positioner>
    </MenuPrimitive.Portal>
  );
}

const menuItemClassName =
  "flex cursor-pointer items-center gap-2.5 rounded-md px-2 py-1.5 text-left text-ui text-foreground outline-none data-highlighted:bg-hover";

function MenuItem({ className, ...props }: MenuPrimitive.Item.Props) {
  return (
    <MenuPrimitive.Item
      className={cn(menuItemClassName, className)}
      {...props}
    />
  );
}

function MenuRadioGroup(props: MenuPrimitive.RadioGroup.Props) {
  return <MenuPrimitive.RadioGroup {...props} />;
}

/** Вариант с галочкой справа; выбранный подсвечен фоном. Выбор закрывает меню. */
function MenuRadioItem({
  className,
  closeOnClick = true,
  children,
  ...props
}: MenuPrimitive.RadioItem.Props) {
  return (
    <MenuPrimitive.RadioItem
      closeOnClick={closeOnClick}
      className={cn(menuItemClassName, "data-checked:bg-chrome", className)}
      {...props}
    >
      {children}
      <MenuPrimitive.RadioItemIndicator className="ml-auto inline-flex self-start pt-0.5 text-accent">
        <Check className="size-[15px]" strokeWidth={2.2} />
      </MenuPrimitive.RadioItemIndicator>
    </MenuPrimitive.RadioItem>
  );
}

function MenuSeparator({ className }: { className?: string }) {
  return (
    <MenuPrimitive.Separator
      className={cn("mx-0.5 my-1 h-px bg-separator", className)}
    />
  );
}

export {
  Menu,
  MenuContent,
  MenuItem,
  MenuRadioGroup,
  MenuRadioItem,
  MenuSeparator,
  MenuTrigger,
};
