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
import { useToastStore } from "@/stores/toast";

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
          className="inline-flex size-6 items-center justify-center rounded-full bg-active text-caption font-semibold text-muted-foreground"
        >
          {name.trim().charAt(0) || "Д"}
        </span>
      </IconButton>
      <MenuContent
        aria-label="Аккаунт"
        side="right"
        align="end"
        sideOffset={8}
        className="w-[248px] rounded-[12px] p-1"
      >
        <div className="mb-1 flex items-center gap-2.5 border-b border-separator px-2 pt-2 pb-2.5">
          <AvatarFace avatar={avatar} name={name} size="menu" />
          <span className="flex min-w-0 flex-1 flex-col">
            <span className="text-body font-medium">{name}</span>
            <span className="truncate text-label text-subtle-foreground">
              {email}
            </span>
          </span>
          <span className="inline-flex h-5 shrink-0 items-center rounded-full bg-separator px-[7px] text-caption font-medium text-muted-foreground">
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
                  className="shrink-0 text-muted-foreground"
                />
                {item.label}
              </MenuLinkItem>
            ) : (
              <MenuItem key={item.id} onClick={openTariffs}>
                <Icon
                  name="quick-actions"
                  size="md"
                  className="shrink-0 text-muted-foreground"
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
                className="shrink-0 text-muted-foreground"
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
