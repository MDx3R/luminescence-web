import type { PlanId } from "@/features/profile/tariff";

export type AccountMenuItemId = "profile" | "upgrade" | "logout";

export type AccountMenuItem = {
  id: AccountMenuItemId;
  label: string;
};

/**
 * Пункты меню у аватара. «Улучшить тариф» есть только на Free:
 * у платного плана подпиской управляют со страницы профиля.
 */
export function accountMenuItems(plan: PlanId): AccountMenuItem[] {
  const items: AccountMenuItem[] = [{ id: "profile", label: "Профиль" }];
  if (plan === "free") items.push({ id: "upgrade", label: "Улучшить тариф" });
  items.push({ id: "logout", label: "Выйти" });
  return items;
}

/** Повторное нажатие на аватар закрывает меню, пункт — тоже. */
export function accountMenuOpen(
  open: boolean,
  action: "toggle" | "close"
): boolean {
  return action === "close" ? false : !open;
}
