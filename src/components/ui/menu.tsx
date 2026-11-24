"use client";

import { Menu as MenuPrimitive } from "@base-ui/react/menu";
import { Check } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";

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
    "anchor" | "side" | "align" | "sideOffset" | "alignOffset"
  >;

function MenuContent({
  className,
  anchor,
  side = "bottom",
  align = "start",
  sideOffset = 8,
  alignOffset = 0,
  ...props
}: MenuContentProps) {
  return (
    <MenuPrimitive.Portal>
      <MenuPrimitive.Positioner
        anchor={anchor}
        side={side}
        align={align}
        sideOffset={sideOffset}
        alignOffset={alignOffset}
        className="z-popover"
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

/** Пункт-переход: ссылка с поведением пункта меню; закрывает меню. */
function MenuLinkItem({ className, ...props }: MenuPrimitive.LinkItem.Props) {
  return (
    <MenuPrimitive.LinkItem
      closeOnClick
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
  indicatorClassName,
  indicator,
  closeOnClick = true,
  children,
  ...props
}: MenuPrimitive.RadioItem.Props & {
  indicatorClassName?: string;
  /** Своя галочка экрана. Без неё остаётся общая галочка меню. */
  indicator?: ReactNode;
}) {
  return (
    <MenuPrimitive.RadioItem
      closeOnClick={closeOnClick}
      className={cn(menuItemClassName, "data-checked:bg-chrome", className)}
      {...props}
    >
      {children}
      <MenuPrimitive.RadioItemIndicator
        className={cn("ml-auto inline-flex text-accent", indicatorClassName)}
      >
        {indicator ?? <Check className="size-[15px] stroke-[2.2]" />}
      </MenuPrimitive.RadioItemIndicator>
    </MenuPrimitive.RadioItem>
  );
}

/** Переключатель в меню: подпись слева, тумблер справа. Меню не закрывает. */
function MenuSwitchItem({
  className,
  children,
  ...props
}: MenuPrimitive.CheckboxItem.Props) {
  return (
    <MenuPrimitive.CheckboxItem
      closeOnClick={false}
      className={cn(menuItemClassName, "group", className)}
      {...props}
    >
      {children}
      <span
        aria-hidden
        className="ml-auto inline-flex h-[15px] w-[26px] shrink-0 items-center justify-start rounded-full bg-checkbox p-0.5 group-data-checked:justify-end group-data-checked:bg-accent"
      >
        <span className="size-[11px] rounded-full bg-surface shadow-[0_1px_2px_rgb(0_0_0/0.2)]" />
      </span>
    </MenuPrimitive.CheckboxItem>
  );
}

/** Пояснение в начале меню: что выбирается и на что влияет. */
function MenuCaption({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      className={cn(
        "px-2 pt-1 pb-1.5 text-label text-muted-foreground",
        className
      )}
      {...props}
    />
  );
}

function MenuGroup(props: MenuPrimitive.Group.Props) {
  return <MenuPrimitive.Group {...props} />;
}

function MenuGroupLabel({
  className,
  ...props
}: MenuPrimitive.GroupLabel.Props) {
  return (
    <MenuPrimitive.GroupLabel
      className={cn(
        "px-2 pt-1 pb-0.5 text-caption font-semibold tracking-[0.02em] text-subtle-foreground",
        className
      )}
      {...props}
    />
  );
}

function MenuSeparator({ className, ...props }: MenuPrimitive.Separator.Props) {
  return (
    <MenuPrimitive.Separator
      className={cn("mx-0.5 my-1 h-px bg-separator", className)}
      {...props}
    />
  );
}

export {
  Menu,
  MenuCaption,
  MenuContent,
  MenuGroup,
  MenuGroupLabel,
  MenuItem,
  MenuLinkItem,
  MenuRadioGroup,
  MenuRadioItem,
  MenuSeparator,
  MenuSwitchItem,
  MenuTrigger,
};
