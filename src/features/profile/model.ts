import type { ProfileAvatar } from "@/features/profile/avatar";
import type { PlanId } from "@/features/profile/tariff";
import {
  profileUsage,
  renewalLabel,
  type UsageMeter,
} from "@/features/profile/usage";

export type SettingKey = "lang" | "theme" | "model" | "where";

export type NoticeKey = "notifyWait" | "notifyDone";

export type ProfileAccount = {
  name: string;
  email: string;
  memberSince: string;
  avatar: ProfileAvatar;
  plan: PlanId;
  usage: UsageMeter[];
  renewal: string;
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

/** Пустое имя не записывается. Пробелы по краям в аккаунт не попадают. */
export function savedName(draft: string): string | null {
  const next = draft.trim();
  return next ? next : null;
}

export function accountWithPlan(
  account: ProfileAccount,
  plan: PlanId
): ProfileAccount {
  return {
    ...account,
    plan,
    usage: profileUsage(plan),
    renewal: renewalLabel(plan),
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
