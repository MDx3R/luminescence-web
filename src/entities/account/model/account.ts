import type { ProfileAvatar } from "@/entities/account/model/avatar";
import type { PaymentRecord, PlanId } from "@/entities/account/model/tariff";
import {
  profileUsage,
  renewalLabel,
  type UsageMeter,
} from "@/entities/account/model/usage";

export type SettingKey = "lang" | "theme" | "model" | "where";

export type NoticeKey = "notifyWait" | "notifyDone";

export type AccountMenuItemId = "profile" | "upgrade" | "logout";

export type AccountMenuItem = {
  id: AccountMenuItemId;
  label: string;
};

export type ProfileAccount = {
  name: string;
  email: string;
  memberSince: string;
  avatar: ProfileAvatar;
  plan: PlanId;
  usage: UsageMeter[];
  renewal: string;
  payments: PaymentRecord[];
};

export type ProfileSettings = {
  lang: string;
  theme: string;
  model: string;
  where: string;
  notifyWait: boolean;
  notifyDone: boolean;
  labels: Record<SettingKey, string>;
  choices: Record<SettingKey, readonly string[]>;
  notices: readonly { key: NoticeKey; label: string }[];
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

/** Пустое имя не записывается. Пробелы по краям в аккаунт не попадают. */
export function savedName(draft: string): string | null {
  const next = draft.trim();
  return next ? next : null;
}

/** Чистое обновление имени в кэше аккаунта. */
export function accountWithName(
  account: ProfileAccount,
  draft: string
): ProfileAccount {
  const next = savedName(draft);
  if (!next) return account;
  return { ...account, name: next };
}

/** Чистое обновление аватара в кэше аккаунта. */
export function accountWithAvatar(
  account: ProfileAccount,
  patch: Partial<ProfileAvatar>
): ProfileAccount {
  return {
    ...account,
    avatar: { ...account.avatar, ...patch },
  };
}

/** Чистое обновление тарифа (и опционально истории платежей) в кэше аккаунта. */
export function accountWithPlan(
  account: ProfileAccount,
  plan: PlanId,
  payment?: PaymentRecord
): ProfileAccount {
  return {
    ...account,
    plan,
    usage: profileUsage(plan),
    renewal: renewalLabel(plan),
    payments: payment ? [payment, ...account.payments] : account.payments,
  };
}

export function applyChoice(
  settings: ProfileSettings,
  key: SettingKey,
  value: string
): ProfileSettings {
  if (!settings.choices[key].includes(value)) return settings;
  return { ...settings, [key]: value };
}

export function toggleNotice(
  settings: ProfileSettings,
  key: NoticeKey
): ProfileSettings {
  return { ...settings, [key]: !settings[key] };
}
