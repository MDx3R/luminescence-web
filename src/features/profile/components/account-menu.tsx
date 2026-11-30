"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { Icon } from "@/components/icon";
import { IconButton } from "@/components/ui/icon-button";
import {
  Menu,
  MenuContent,
  MenuItem,
  MenuLinkItem,
  MenuSeparator,
  MenuTrigger,
} from "@/components/ui/menu";
import { accountMenuItems, accountMenuOpen } from "@/features/profile/account";
import { profileQueries } from "@/features/profile/api";
import { INITIAL_AVATAR } from "@/features/profile/avatar";
import { AvatarFace } from "@/features/profile/components/avatar-face";
import { useProfileStore } from "@/features/profile/store";
import { planById } from "@/features/profile/tariff";
import { routes } from "@/lib/routes";
import { cn } from "@/lib/utils";
import { useToastStore } from "@/stores/toast";

type AccountMenuPanelProps = {
  initial: string;
  name: string;
  email: string;
  planName: string;
  hoveredItem?: "profile" | "tariff" | "logout";
  onProfile?: () => void;
  onTariff?: () => void;
  onLogout?: () => void;
  className?: string;
};

/** Презентационное меню аккаунта (шапка профиля, тариф и выход). */
export function AccountMenuPanel({
  initial,
  name,
  email,
  planName,
  hoveredItem,
  onProfile,
  onTariff,
  onLogout,
  className,
}: AccountMenuPanelProps) {
  return (
    <div
      role="menu"
      aria-label="Аккаунт"
      className={cn(
        "w-[248px] rounded-lg border border-line-strong bg-surface p-[var(--space-1)] shadow-pop",
        className
      )}
    >
      <div className="mb-[var(--space-1)] flex items-center gap-[var(--space-2-5)] border-b border-fill px-[var(--space-2)] pt-[var(--space-2)] pb-[var(--space-2-5)]">
        <span
          aria-hidden="true"
          className="inline-flex size-[var(--control-md)] shrink-0 items-center justify-center rounded-pill bg-accent-tint text-[14px] font-semibold text-accent"
        >
          {initial}
        </span>
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="text-ui-row font-medium text-ink">{name}</span>
          <span className="truncate text-[12px] leading-[1.35] text-subtle">
            {email}
          </span>
        </span>
        <span className="inline-flex h-[var(--space-5)] shrink-0 items-center rounded-pill bg-fill px-[var(--space-2)] text-[11px] font-medium text-muted">
          {planName}
        </span>
      </div>
      <button
        type="button"
        role="menuitem"
        onClick={onProfile}
        className={cn(
          "flex h-[var(--row-h)] w-full cursor-pointer items-center gap-[var(--space-2)] rounded-sm border-0 bg-transparent px-[var(--space-2)] text-left text-ui-row text-ink hover:bg-hover",
          hoveredItem === "profile" && "bg-hover"
        )}
      >
        <Icon name="circle-user" size="md" className="shrink-0 text-muted" />
        Профиль
      </button>
      <button
        type="button"
        role="menuitem"
        onClick={onTariff}
        className={cn(
          "flex h-[var(--row-h)] w-full cursor-pointer items-center gap-[var(--space-2)] rounded-sm border-0 bg-transparent px-[var(--space-2)] text-left text-ui-row text-ink hover:bg-hover",
          hoveredItem === "tariff" && "bg-hover"
        )}
      >
        <Icon name="sparkles" size="md" className="shrink-0 text-muted" />
        Тариф
      </button>
      <div className="my-[var(--space-1)] h-px bg-fill" />
      <button
        type="button"
        role="menuitem"
        onClick={onLogout}
        className={cn(
          "flex h-[var(--row-h)] w-full cursor-pointer items-center gap-[var(--space-2)] rounded-sm border-0 bg-transparent px-[var(--space-2)] text-left text-ui-row text-ink hover:bg-hover",
          hoveredItem === "logout" && "bg-hover"
        )}
      >
        <Icon name="arrow-left" size="md" className="shrink-0 text-muted" />
        Выйти
      </button>
    </div>
  );
}

/** Аватар внизу тулбара: профиль, тариф и выход. */
export function AccountMenu() {
  const pathname = usePathname();
  const { data: account } = useQuery(profileQueries.account());
  const name = account?.name ?? "";
  const email = account?.email ?? "";
  const avatar = account?.avatar ?? INITIAL_AVATAR;
  const plan = account?.plan ?? "free";
  const openTariffs = useProfileStore((state) => state.openTariffs);
  const showToast = useToastStore((state) => state.showToast);
  const [open, setOpen] = useState(false);
  useCloseTariffsOffProfile();

  const planName = planById(plan).name;
  const onProfile = pathname === routes.profile;

  return (
    <Menu
      open={open}
      onOpenChange={(next) => {
        setOpen((current) =>
          accountMenuOpen(current, next ? "toggle" : "close")
        );
      }}
    >
      <IconButton
        size="lg"
        label="Аккаунт"
        delay={0}
        tooltipSide="right"
        tooltipSideOffset={8}
        active={open || onProfile}
        aria-haspopup="menu"
        aria-expanded={open}
        render={<MenuTrigger />}
      >
        <span
          aria-hidden
          className="inline-flex size-6 items-center justify-center rounded-full bg-selected text-[11px] font-semibold text-muted"
        >
          {name.trim().charAt(0) || "Д"}
        </span>
      </IconButton>
      <MenuContent
        aria-label="Аккаунт"
        side="right"
        align="end"
        sideOffset={8}
        className="w-[248px] rounded-lg p-[var(--space-1)]"
      >
        <div className="mb-[var(--space-1)] flex items-center gap-[var(--space-2-5)] border-b border-fill px-[var(--space-2)] pt-[var(--space-2)] pb-[var(--space-2-5)]">
          <AvatarFace avatar={avatar} name={name} size="menu" />
          <span className="flex min-w-0 flex-1 flex-col">
            <span className="text-ui-row font-medium text-ink">{name}</span>
            <span className="truncate text-[12px] leading-[1.35] text-subtle">
              {email}
            </span>
          </span>
          <span className="inline-flex h-[var(--space-5)] shrink-0 items-center rounded-pill bg-fill px-[var(--space-2)] text-[11px] font-medium text-muted">
            {planName}
          </span>
        </div>
        {accountMenuItems(plan)
          .filter((item) => item.id !== "logout")
          .map((item) =>
            item.id === "profile" ? (
              <MenuLinkItem
                key={item.id}
                render={<Link href={routes.profile} />}
              >
                <Icon
                  name="circle-user"
                  size="md"
                  className="shrink-0 text-muted"
                />
                {item.label}
              </MenuLinkItem>
            ) : (
              <MenuItem key={item.id} onClick={openTariffs}>
                <Icon
                  name="quick-actions"
                  size="md"
                  className="shrink-0 text-muted"
                />
                {item.label}
              </MenuItem>
            )
          )}
        <MenuSeparator className="mx-0" />
        {accountMenuItems(plan)
          .filter((item) => item.id === "logout")
          .map((item) => (
            <MenuItem
              key={item.id}
              onClick={() =>
                showToast("Вы вышли из аккаунта", undefined, "bottom")
              }
            >
              <Icon
                name="arrow-left"
                size="md"
                className="shrink-0 text-muted"
              />
              {item.label}
            </MenuItem>
          ))}
      </MenuContent>
    </Menu>
  );
}

/** Уход со страницы профиля закрывает окно тарифов, открытие — нет. */
function useCloseTariffsOffProfile() {
  const pathname = usePathname();
  const closeTariffs = useProfileStore((state) => state.closeTariffs);
  const onProfile = useRef(pathname === routes.profile);

  useEffect(() => {
    const next = pathname === routes.profile;
    if (onProfile.current && !next) closeTariffs();
    onProfile.current = next;
  }, [pathname, closeTariffs]);
}
