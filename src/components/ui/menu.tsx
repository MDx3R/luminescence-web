"use client";

import { Menu as MenuPrimitive } from "@base-ui/react/menu";
import type { ComponentProps, ReactNode } from "react";

import { Icon } from "@/components/icon";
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
  > &
  Pick<MenuPrimitive.Portal.Props, "container">;

function MenuContent({
  className,
  anchor,
  side = "bottom",
  align = "start",
  sideOffset = 8,
  alignOffset = 0,
  container,
  ...props
}: MenuContentProps) {
  return (
    <MenuPrimitive.Portal container={container}>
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
            "flex flex-col rounded-lg border border-line-strong bg-surface p-[var(--menu-pad)] shadow-pop outline-none",
            className
          )}
          {...props}
        />
      </MenuPrimitive.Positioner>
    </MenuPrimitive.Portal>
  );
}

const menuItemClassName =
  "flex h-[var(--row-h)] cursor-pointer items-center gap-[var(--space-2)] rounded-sm px-[var(--space-2)] text-left text-ui-row text-ink outline-none data-highlighted:bg-hover";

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
      className={cn(menuItemClassName, "data-checked:bg-selected", className)}
      {...props}
    >
      {children}
      <MenuPrimitive.RadioItemIndicator
        className={cn("ml-auto inline-flex text-accent", indicatorClassName)}
      >
        {indicator ?? <Icon name="check" size="md" />}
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
        className="ml-auto inline-flex h-[var(--status)] w-[var(--row-h)] shrink-0 items-center justify-start rounded-full bg-fill p-[var(--space-0-5)] group-data-checked:justify-end group-data-checked:bg-accent"
      >
        <span className="size-[var(--icon-md)] rounded-full bg-surface shadow-hairline" />
      </span>
    </MenuPrimitive.CheckboxItem>
  );
}

/** Пояснение в начале меню: что выбирается и на что влияет. */
function MenuCaption({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      className={cn(
        "px-[var(--space-2)] pt-[var(--space-1)] pb-[var(--space-1-5)] text-ui-meta text-muted",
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
        "px-[var(--space-2)] pt-[var(--space-1)] pb-[var(--space-0-5)] text-ui-meta font-semibold text-subtle",
        className
      )}
      {...props}
    />
  );
}

function MenuSeparator({ className, ...props }: MenuPrimitive.Separator.Props) {
  return (
    <MenuPrimitive.Separator
      className={cn(
        "mx-[var(--space-0-5)] my-[var(--space-1)] h-px bg-line",
        className
      )}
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
