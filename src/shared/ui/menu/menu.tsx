"use client";

import { Menu as MenuPrimitive } from "@base-ui/react/menu";
import type { ComponentProps, ReactNode } from "react";

import { cn } from "@/shared/lib/utils";
import { Icon, type IconName } from "@/shared/ui/icon";

export function Menu(props: MenuPrimitive.Root.Props) {
  return <MenuPrimitive.Root {...props} />;
}

export function MenuTrigger(props: MenuPrimitive.Trigger.Props) {
  return <MenuPrimitive.Trigger data-slot="menu-trigger" {...props} />;
}

export type MenuContentProps = MenuPrimitive.Popup.Props &
  Pick<
    MenuPrimitive.Positioner.Props,
    "anchor" | "side" | "align" | "sideOffset" | "alignOffset"
  > &
  Pick<MenuPrimitive.Portal.Props, "container">;

export function MenuContent({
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
        className="z-50"
      >
        <MenuPrimitive.Popup
          data-slot="menu-content"
          className={cn(
            "box-border flex origin-[var(--transform-origin)] flex-col gap-[var(--space-0-5)] rounded-lg border border-line-strong bg-surface p-[var(--menu-pad)] shadow-pop transition-[opacity,transform] duration-[var(--duration-fast)] ease-[var(--ease-out)] outline-none data-[ending-style]:scale-[0.98] data-[ending-style]:opacity-0 data-[starting-style]:scale-[0.98] data-[starting-style]:opacity-0",
            className
          )}
          {...props}
        />
      </MenuPrimitive.Positioner>
    </MenuPrimitive.Portal>
  );
}

const menuItemClassName =
  "box-border flex min-h-[var(--row-h)] w-full cursor-pointer items-center gap-[var(--space-2)] rounded-sm border-0 bg-transparent px-[var(--space-2)] text-left text-ui-row text-ink outline-none transition-colors duration-[var(--duration-fast)] ease-[var(--ease-standard)] hover:bg-hover data-highlighted:bg-hover";

export function MenuItem({ className, ...props }: MenuPrimitive.Item.Props) {
  return (
    <MenuPrimitive.Item
      className={cn(menuItemClassName, className)}
      {...props}
    />
  );
}

/** Пункт-переход: ссылка с поведением пункта меню; закрывает меню. */
export function MenuLinkItem({
  className,
  ...props
}: MenuPrimitive.LinkItem.Props) {
  return (
    <MenuPrimitive.LinkItem
      closeOnClick
      className={cn(menuItemClassName, className)}
      {...props}
    />
  );
}

export function MenuRadioGroup(props: MenuPrimitive.RadioGroup.Props) {
  return <MenuPrimitive.RadioGroup {...props} />;
}

/** Вариант с галочкой справа; выбранный подсвечен фоном. Выбор закрывает меню. */
export function MenuRadioItem({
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
export function MenuSwitchItem({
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
        className="ml-auto inline-flex h-[var(--status)] w-[var(--row-h)] shrink-0 items-center justify-start rounded-pill bg-fill p-[var(--space-0-5)] transition-colors duration-[var(--duration-fast)] ease-[var(--ease-standard)] group-data-checked:justify-end group-data-checked:bg-accent"
      >
        <span className="size-[var(--icon-md)] rounded-pill bg-surface shadow-hairline" />
      </span>
    </MenuPrimitive.CheckboxItem>
  );
}

/** Пояснение в начале меню: что выбирается и на что влияет. */
export function MenuCaption({ className, ...props }: ComponentProps<"div">) {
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

export function MenuGroup(props: MenuPrimitive.Group.Props) {
  return <MenuPrimitive.Group {...props} />;
}

export function MenuGroupLabel({
  className,
  ...props
}: MenuPrimitive.GroupLabel.Props) {
  return (
    <MenuPrimitive.GroupLabel
      className={cn(
        "px-[var(--space-2)] pt-[var(--space-2)] pb-[var(--space-1)] text-[length:var(--text-xs)] leading-[var(--leading-snug)] font-medium text-subtle",
        className
      )}
      {...props}
    />
  );
}

export function MenuSeparator({
  className,
  ...props
}: MenuPrimitive.Separator.Props) {
  return (
    <MenuPrimitive.Separator
      className={cn(
        "my-[var(--space-1)] h-px w-full shrink-0 bg-line",
        className
      )}
      {...props}
    />
  );
}

export type MenuAccountInfo = {
  initials?: string;
  avatar?: ReactNode;
  name: string;
  email?: string;
  plan?: string;
  paid?: boolean;
};

export type MenuSurfaceItem =
  | { type: "divider"; id?: string }
  | { type: "group"; id?: string; label: string }
  | {
      type?: "item";
      id: string;
      icon?: IconName;
      label: string;
      desc?: string;
      sub?: string;
      kbd?: string;
      meta?: ReactNode;
      danger?: boolean;
      disabled?: boolean;
      active?: boolean;
      current?: boolean;
      selected?: boolean;
      tocLevel?: 1 | 2 | 3;
      onClick?: () => void;
    };

export type MenuSurfaceProps = Omit<ComponentProps<"div">, "children"> & {
  variant?: "default" | "wide";
  account?: MenuAccountInfo;
  header?: ReactNode;
  items?: MenuSurfaceItem[];
  children?: ReactNode;
};

/** Каноническая поверхность меню DS (команды, аккаунт, оглавление). */
export function MenuSurface({
  role = "menu",
  variant = "default",
  account,
  header,
  items,
  className,
  children,
  ...props
}: MenuSurfaceProps) {
  const isListbox = role === "listbox";

  return (
    <div
      role={role}
      data-slot="menu-surface"
      className={cn(
        "box-border flex w-[var(--sidebar-w)] flex-col gap-[var(--space-0-5)] rounded-lg border border-line-strong bg-surface p-[var(--menu-pad)] shadow-pop",
        variant === "wide" &&
          "w-[var(--column-w)] max-w-full p-[var(--space-1-5)]",
        className
      )}
      {...props}
    >
      {header ??
        (account ? (
          <div className="mb-[var(--space-1)] flex items-center gap-[var(--space-2-5)] border-b border-line px-[var(--space-2)] pt-[var(--space-2)] pb-[var(--space-2-5)]">
            {account.avatar ?? (
              <span className="inline-flex size-[var(--row-h)] shrink-0 items-center justify-center rounded-card bg-accent-tint text-[length:var(--text-mono)] leading-[var(--leading-none)] font-semibold text-accent-ink">
                {account.initials ?? "Д"}
              </span>
            )}
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="min-w-0 flex-1 truncate text-ink">
                {account.name}
              </span>
              {account.email ? (
                <span className="truncate text-[length:var(--text-xs)] leading-[var(--leading-snug)] text-subtle">
                  {account.email}
                </span>
              ) : null}
            </span>
            {account.plan ? (
              <span
                className={cn(
                  "inline-flex h-[var(--status)] items-center rounded-pill px-[var(--space-2)] text-[length:var(--text-xs)] leading-[var(--leading-none)] font-medium",
                  account.paid
                    ? "bg-accent-tint text-accent-ink"
                    : "bg-fill text-muted"
                )}
              >
                {account.plan}
              </span>
            ) : null}
          </div>
        ) : null)}
      {children ??
        items?.map((item, idx) => {
          if (item.type === "divider") {
            return (
              <hr
                key={item.id ?? `divider-${idx}`}
                className="my-[var(--space-1)] h-px w-full shrink-0 border-0 bg-line"
              />
            );
          }
          if (item.type === "group") {
            return (
              <div
                key={item.id ?? `group-${idx}`}
                className="px-[var(--space-2)] pt-[var(--space-2)] pb-[var(--space-1)] text-[length:var(--text-xs)] leading-[var(--leading-snug)] font-medium text-subtle"
              >
                {item.label}
              </div>
            );
          }

          const isActive = Boolean(item.active || item.current);
          const itemRole = isListbox ? "option" : "menuitem";

          return (
            <button
              key={item.id}
              type="button"
              role={itemRole}
              aria-selected={
                itemRole === "option"
                  ? Boolean(item.selected || item.active)
                  : undefined
              }
              aria-current={item.current ? "true" : undefined}
              disabled={item.disabled}
              onClick={item.onClick}
              className={cn(
                "box-border flex min-h-[var(--row-h)] w-full cursor-pointer items-center gap-[var(--space-2)] rounded-sm border-0 bg-transparent px-[var(--space-2)] text-left text-ui-row text-subtle outline-none hover:bg-hover focus-visible:outline-offset-[var(--focus-ring)] focus-visible:outline-[var(--focus-ring)] focus-visible:outline-accent disabled:cursor-default disabled:opacity-40",
                item.sub && "py-[var(--space-1-5)]",
                isActive && "bg-selected text-ink hover:bg-selected",
                item.danger && "text-danger"
              )}
            >
              {item.icon ? (
                <Icon
                  name={item.icon}
                  size="md"
                  className={cn(
                    "shrink-0",
                    isActive && "text-ink",
                    item.danger && "text-danger"
                  )}
                  aria-hidden
                />
              ) : null}
              {item.sub ? (
                <span className="flex min-w-0 flex-1 flex-col">
                  <span
                    className={cn(
                      "min-w-0 flex-1 truncate text-ink",
                      isActive && "font-medium",
                      item.danger && "text-danger"
                    )}
                  >
                    {item.label}
                  </span>
                  <span className="truncate text-[length:var(--text-xs)] leading-[var(--leading-snug)] text-subtle">
                    {item.sub}
                  </span>
                </span>
              ) : (
                <span
                  className={cn(
                    "min-w-0 flex-1 truncate text-ink",
                    item.tocLevel === 1 && "font-medium",
                    item.tocLevel === 2 && "pl-[var(--space-5)]",
                    item.tocLevel === 3 && "pl-[var(--space-8)]",
                    isActive && "font-medium",
                    item.danger && "text-danger"
                  )}
                >
                  {item.label}
                  {item.desc ? (
                    <span className="ml-[var(--space-2)] font-normal text-subtle">
                      {item.desc}
                    </span>
                  ) : null}
                </span>
              )}
              {item.meta ? (
                <span className="shrink-0 text-[length:var(--text-xs)] text-faint">
                  {item.meta}
                </span>
              ) : null}
              {item.kbd ? (
                <kbd className="inline-flex h-[var(--status)] shrink-0 items-center rounded-pill border-0 bg-hover px-[var(--space-2)] font-sans text-[length:var(--text-xs)] leading-[var(--leading-none)] font-medium whitespace-nowrap text-muted">
                  {item.kbd}
                </kbd>
              ) : item.selected ? (
                <Icon
                  name="check"
                  size="sm"
                  className="shrink-0 text-accent"
                  aria-hidden
                />
              ) : null}
            </button>
          );
        })}
    </div>
  );
}
